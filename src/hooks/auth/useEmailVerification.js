import { useEffect, useRef, useState } from "react";
import { authErrorMessage, confirmEmailCode, requestEmailCode } from "../../api/auth/authApi.js";

import {
  confirmedSession, emptySession, expireIfCurrent, expireSession, issuedSession,
  rememberDeadline, resetSession, retryDeadline, validToken,
} from "./emailVerificationState.js";

const secondsLeft = (deadline, now) => Math.max(0, Math.ceil((deadline - now) / 1000));

export default function useEmailVerification() {
  const [{ session, code, error }, setState] = useState({ session: emptySession, code: "", error: "" });
  const [pending, setPending] = useState("");
  const [now, setNow] = useState(Date.now);
  const active = useRef(null);
  const deadlines = useRef(new Map());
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
        setState((previous) => expireIfCurrent(previous, session));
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
  }, [session, expiresAt, resendAt, verificationToken]);

  function setError(message) {
    setState((previous) => ({ ...previous, error: message }));
  }

  function reset(message = "", email = "") {
    active.current?.abort();
    active.current = null;
    setPending("");
    const time = Date.now();
    setNow(time);
    setState({ session: resetSession(email, deadlines.current, time), code: "", error: message });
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
      const next = confirming ? confirmedSession(email, data, time) : issuedSession(email, data, time);
      if (!confirming) rememberDeadline(deadlines.current, email, next.resendAt, time);
      setState({ session: next, code: "", error: "" });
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
        rememberDeadline(deadlines.current, email, until, time);
        setNow(time);
        setState((previous) => ({ ...previous, session: { ...previous.session, resendAt: until } }));
        setError(verificationId && time < expiresAt
          ? "재발송이 제한됐어요. 기존 인증번호는 계속 입력할 수 있어요."
          : "발송 요청이 많아요. 대기 시간이 끝나면 다시 요청해 주세요.");
        return;
      } else if (response?.data?.code === "VERIFICATION_EXPIRED") {
        setState((previous) => ({ ...previous, session: expireSession(previous.session), code: "" }));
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
      const digits = value.replace(/[^0-9]/g, "").slice(0, 6);
      setState((previous) => ({ ...previous, code: digits, error: "" }));
    },
  };
}
