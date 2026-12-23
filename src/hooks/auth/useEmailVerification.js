import { useEffect, useRef, useState } from "react";
import { authErrorMessage, confirmEmailCode, requestEmailCode } from "../../api/auth/authApi.js";

import {
  confirmedSession, emptySession, expireSession, issuedSession, resetSession, retryDeadline, validToken,
} from "./emailVerificationState.js";

const secondsLeft = (deadline, now) => Math.max(0, Math.ceil((deadline - now) / 1000));

export default function useEmailVerification() {
  const [session, setSession] = useState(emptySession);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");
  const [now, setNow] = useState(Date.now);
  const active = useRef(null);
  const lastLimit = useRef(null);
  const { expiresAt, resendAt, verificationId, verificationToken } = session;

  useEffect(() => () => active.current?.abort(), []);

  // 백그라운드 탭에서도 타이머가 밀리지 않도록 종료 시각을 기준으로 계산한다.
  useEffect(() => {
    if (!expiresAt && !resendAt) return;
    let timer;
    function tick() {
      clearTimeout(timer);
      const time = Date.now();
      if (!verificationToken) setNow(time);
      if (expiresAt && time >= expiresAt) {
        setSession((previous) => previous.expiresAt === expiresAt
          ? expireSession(previous) : previous);
        setCode("");
        setError(verificationToken
          ? "인증 시간이 지났어요. 이메일을 다시 인증해 주세요."
          : "인증번호가 만료됐어요. 새 번호를 받아 주세요.");
      } else if (verificationToken) {
        timer = setTimeout(tick, expiresAt - time);
      } else if (time < Math.max(expiresAt, resendAt)) {
        timer = setTimeout(tick, 1000);
      }
    }
    timer = setTimeout(tick, verificationToken ? Math.max(0, expiresAt - Date.now()) : 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [expiresAt, resendAt, verificationToken]);

  function reset(message = "", email = "") {
    active.current?.abort();
    active.current = null;
    setPending("");
    const time = Date.now();
    setNow(time);
    setSession(resetSession(email, lastLimit.current, time));
    setCode("");
    setError(message);
  }

  async function run(action, email) {
    if (active.current) return;
    const confirming = action === "confirm";
    if (confirming && (!verificationId || email !== session.email || code.length !== 6)) return;
    if (!confirming && Date.now() < resendAt) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(action);
    setError("");
    try {
      const data = confirming
        ? await confirmEmailCode(email, verificationId, code, controller.signal)
        : await requestEmailCode(email, controller.signal);
      if (controller.signal.aborted) return;
      const time = Date.now();
      setNow(time);
      setCode("");
      setError("");
      setSession(confirming ? confirmedSession(email, data, time) : issuedSession(email, data, time));
    } catch (failure) {
      if (controller.signal.aborted) return;
      const response = failure.response;
      if (!confirming && verificationId && (!response || response.status === 504)) {
        if (Date.now() < expiresAt) {
          setError("재발송 결과를 확인할 수 없어요. 재발송 전에 받은 번호를 입력하거나 다시 요청해 주세요.");
        }
        return;
      }
      if (response?.status === 429) {
        const time = Date.now();
        const until = retryDeadline(response.headers?.["retry-after"], time);
        lastLimit.current = { email: email.toLowerCase(), until };
        setNow(time);
        setSession((previous) => ({ ...previous, resendAt: until }));
        setError(verificationId && time < expiresAt
          ? "재발송이 제한됐어요. 기존 인증번호는 계속 입력할 수 있어요."
          : "발송 요청이 많아요. 대기 시간이 끝나면 다시 요청해 주세요.");
        return;
      } else if (response?.data?.code === "VERIFICATION_EXPIRED") {
        setSession(expireSession);
        setCode("");
      } else if (response?.status === 409) {
        reset();
      }
      setError(authErrorMessage(failure));
    } finally {
      if (active.current === controller) {
        active.current = null;
        setPending("");
      }
    }
  }

  function tokenFor(email) {
    return validToken(session, email, Date.now());
  }

  return {
    code, error, pending, reset, run, tokenFor,
    isVerified: Boolean(verificationToken),
    hasCode: Boolean(verificationId),
    seconds: secondsLeft(expiresAt, now),
    resendSeconds: secondsLeft(resendAt, now),
    changeCode(value) {
      setCode(value.replace(/[^0-9]/g, "").slice(0, 6));
      setError("");
    },
  };
}
