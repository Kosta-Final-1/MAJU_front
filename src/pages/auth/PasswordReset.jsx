import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { authErrorMessage, hasActiveSession } from "../../api/auth/authApi.js";
import { requestPasswordResetCode, resetPassword } from "../../api/auth/passwordResetApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import {
  emptySession, expireSession, issuedSession, rememberDeadline, resetSession, retryDeadline,
} from "../../hooks/auth/emailVerificationState.js";
import SlideLink from "../../components/common/SlideLink.jsx";
import form from "./Signup.module.css";
import notice from "./SessionExpired.module.css";
import styles from "./PasswordReset.module.css";

const NO_ERROR = { name: "", message: "" };

const REQUIRED_MESSAGES = {
  email: "이메일을 입력해 주세요.",
  code: "인증번호를 입력해 주세요.",
  password: "새 비밀번호를 입력해 주세요.",
  passwordConfirmation: "비밀번호를 다시 입력해 주세요.",
};

const FORMAT_MESSAGES = {
  email: "올바른 이메일 주소를 입력해 주세요.",
  code: "숫자 6자리를 입력해 주세요.",
  password: "영문 또는 숫자 4~30자로 입력해 주세요.",
};

function formatTime(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

// 응답을 받지 못해 서버가 처리했는지 알 수 없는 경우
function isResultUnknown(error) {
  return Boolean(error.request) && (!error.response || error.response.status === 504);
}

// MAJU PasswordReset 화면
export default function PasswordReset() {
  const isLoggedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);
  const navigate = useNavigate();
  // 로그인에서 왔으면 그 화면으로 돌아가고, 주소를 직접 열었으면 로그인으로 간다
  const goBack = () => {
    if (history.state?.idx > 0) navigate(-1);
    else navigate("/login", { replace: true, state: { fromApp: true } });
  };
  const [session, setSession] = useState(emptySession);
  const [now, setNow] = useState(Date.now);
  const [pending, setPending] = useState("");
  const [error, setError] = useState(NO_ERROR);
  const [isDone, setIsDone] = useState(false);
  const resendDeadlines = useRef(new Map());
  const { verificationId, expiresAt, resendAt } = session;
  const hasCode = Boolean(verificationId) && now < expiresAt;
  const isWaiting = now < resendAt;
  const emailError = error.name === "email" ? error.message
    : verificationId && !hasCode ? "인증번호가 만료됐어요. 새 번호를 받아 주세요." : "";

  // 남은 시간은 종료 시각을 기준으로 다시 계산한다
  useEffect(() => {
    const end = Math.max(expiresAt, resendAt);
    if (!end) return;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= end) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt, resendAt]);

  // 브라우저 기본 말풍선 대신 첫 번째로 잘못된 칸에 우리 문구를 보여준다
  function handleInvalid(event) {
    event.preventDefault();
    const field = event.target;
    if (field !== event.currentTarget.querySelector("input:invalid")) return;
    const messages = field.validity.valueMissing ? REQUIRED_MESSAGES : FORMAT_MESSAGES;
    setError({ name: field.name, message: messages[field.name] });
    field.focus();
  }

  function handleFieldChange(event) {
    if (event.target.name === error.name || error.name === "form") setError(NO_ERROR);
  }

  function handleEmailChange(event) {
    const time = Date.now();
    setNow(time);
    setSession(resetSession(event.target.value, resendDeadlines.current, time));
    setError(NO_ERROR);
  }

  function handleCodeChange(event) {
    event.target.value = event.target.value.replace(/[^0-9]/g, "").slice(0, 6);
    handleFieldChange(event);
  }

  async function handleSend(event) {
    const { email: emailInput, code: codeInput } = event.currentTarget.form.elements;
    if (pending || !emailInput.checkValidity()) return;
    const email = emailInput.value.trim();
    setPending("send");
    setError(NO_ERROR);
    try {
      const data = await requestPasswordResetCode(email);
      const time = Date.now();
      const next = issuedSession(email, data, time);
      rememberDeadline(resendDeadlines.current, email, next.resendAt, time);
      setNow(time);
      setSession(next);
      if (codeInput) codeInput.value = "";
    } catch (failure) {
      let message = authErrorMessage(failure);
      if (failure.response?.status === 429) {
        const time = Date.now();
        const until = retryDeadline(failure.response.headers?.["retry-after"], time);
        rememberDeadline(resendDeadlines.current, email, until, time);
        setNow(time);
        setSession((previous) => ({ ...previous, resendAt: until }));
        message = "발송 요청이 많아요. 대기 시간이 끝나면 다시 요청해 주세요.";
      } else if (hasCode && isResultUnknown(failure)) {
        message = "재발송 결과를 확인할 수 없어요. 전에 받은 번호를 입력하거나 다시 요청해 주세요.";
      }
      setError({ name: "email", message });
    } finally {
      setPending("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || !hasCode) return;
    const { code, password, passwordConfirmation } = event.currentTarget.elements;
    if (password.value !== passwordConfirmation.value) {
      passwordConfirmation.value = "";
      setError({ name: "passwordConfirmation", message: "비밀번호가 일치하지 않아요." });
      passwordConfirmation.focus();
      return;
    }

    setPending("reset");
    setError(NO_ERROR);
    try {
      await resetPassword({
        email: session.email,
        verificationId,
        verificationCode: code.value,
        newPassword: password.value,
      });
      setIsDone(true);
    } catch (failure) {
      const message = authErrorMessage(failure);
      const reason = failure.response?.data?.code;
      if (reason === "INVALID_VERIFICATION_CODE") {
        code.value = "";
        setError({ name: "code", message });
        code.focus();
      } else if (reason === "VERIFICATION_EXPIRED") {
        setSession(expireSession(session));
        setError({ name: "email", message });
      } else {
        setError({
          name: "form",
          message: isResultUnknown(failure)
            ? "변경 결과를 확인할 수 없어요. 새 비밀번호로 로그인해 보고, 안 되면 다시 시도해 주세요."
            : message,
        });
      }
    } finally {
      setPending("");
    }
  }

  // 비밀번호를 바꾸면 서버가 모든 로그인을 풀기 때문에, 다시 로그인하도록 안내한다
  if (isDone) {
    return (
      <main className={notice.page}>
        <h1>비밀번호를 바꿨어요</h1>
        <p>모든 기기에서 로그아웃됐어요. 새 비밀번호로 로그인해 주세요.</p>
        <SlideLink to="/login" state={{ fromApp: true }} replace className={notice.link}>로그인</SlideLink>
      </main>
    );
  }
  if (isLoggedIn) return <Navigate to="/maju" replace />;

  const errorProps = (name) => ({
    "aria-invalid": error.name === name,
    "aria-describedby": error.name === name ? `reset-${name}-error` : undefined,
  });
  const fieldError = (name) => error.name === name && (
    <span id={`reset-${name}-error`} role="alert" className={form.formError}>{error.message}</span>
  );

  return (
    <div className="phone">
      <form className={form.screen} onSubmit={handleSubmit} onInvalid={handleInvalid}>
        <div className={form.header}>
          <SlideLink to="/login" state={{ fromApp: true }} replace isBack onSlide={goBack}
            aria-label="뒤로" className={form.backLink}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6"></path>
            </svg>
          </SlideLink>
          <div className={form.headerTitle}>비밀번호 찾기</div>
        </div>
        <div className={`${form.content} ${styles.content}`}>
          <div className={styles.intro}>
            <h1>비밀번호를 다시 정해 주세요.</h1>
            <p>가입한 이메일로 인증번호를 보내 드려요.</p>
          </div>
          <div className={form.field}>
            <span className={form.fieldHeading}>
              <label htmlFor="reset-email">이메일 *</label>
            </span>
            <div className={form.emailRow}>
              <input id="reset-email" type="email" name="email" autoComplete="username" maxLength={255}
                required readOnly={Boolean(pending)} placeholder="가입한 이메일 주소" className={form.input}
                aria-invalid={Boolean(emailError)} aria-describedby="reset-email-status"
                onChange={handleEmailChange} />
              <button type="button" className={form.checkEmailButton}
                disabled={Boolean(pending) || isWaiting} onClick={handleSend}>
                {pending === "send" ? "발송 중…"
                  : isWaiting ? `${hasCode ? "재발송" : "대기"} ${formatTime(resendAt - now)}`
                  : hasCode ? "재발송" : "인증번호 받기"}
              </button>
            </div>
            {emailError ? (
              <span id="reset-email-status" role="alert" className={form.formError}>{emailError}</span>
            ) : hasCode && (
              <span id="reset-email-status" role="status" className={form.codeHint}>
                가입된 이메일이라면 인증번호가 도착해요.
              </span>
            )}
          </div>
          {hasCode && (
            <label className={form.field}>
              <span className={form.fieldHeading}><span>인증번호 *</span>{fieldError("code")}</span>
              <div className={form.codeBox}>
                <input type="text" name="code" inputMode="numeric" autoComplete="one-time-code"
                  pattern="[0-9]{6}" required readOnly={Boolean(pending)} placeholder="숫자 6자리"
                  className={form.input} {...errorProps("code")} onChange={handleCodeChange} />
                <span className={form.timer} role="timer" aria-label="인증번호 남은 시간">
                  {formatTime(expiresAt - now)}
                </span>
              </div>
            </label>
          )}
          <label className={form.field}>
            <span className={form.fieldHeading}><span>새 비밀번호 *</span>{fieldError("password")}</span>
            <input type="password" name="password" autoComplete="new-password" pattern="[A-Za-z0-9]{4,30}"
              required readOnly={Boolean(pending)} placeholder="영문 또는 숫자 4~30자"
              className={form.input} {...errorProps("password")} onChange={handleFieldChange} />
          </label>
          <label className={form.field}>
            <span className={form.fieldHeading}>
              <span>새 비밀번호 확인 *</span>{fieldError("passwordConfirmation")}
            </span>
            <input type="password" name="passwordConfirmation" autoComplete="new-password"
              required readOnly={Boolean(pending)} placeholder="새 비밀번호 다시 입력"
              className={form.input} {...errorProps("passwordConfirmation")} onChange={handleFieldChange} />
          </label>
          {fieldError("form")}
        </div>
        <div className={`${form.footer} ${styles.footer}`}>
          <div className={form.actions}>
            <SlideLink to="/login" state={{ fromApp: true }} replace isBack onSlide={goBack}
              className={form.cancelButton}>
              취소
            </SlideLink>
            <button type="submit" disabled={Boolean(pending) || !hasCode} className={form.signupButton}>
              {pending === "reset" ? "변경 중…" : "비밀번호 변경"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
