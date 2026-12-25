import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { authErrorMessage, signup } from "../../api/auth/authApi.js";
import useEmailVerification from "../../hooks/auth/useEmailVerification.js";
import { slideToPage } from "../../components/common/pageSlide.js";
import SlideLink from "../../components/common/SlideLink.jsx";
import BubbleScene from "../../components/scene/BubbleScene.jsx";
import styles from "./Signup.module.css";

const REQUIRED_FIELD_MESSAGES = {
  password: "비밀번호를 입력해 주세요.",
  passwordConfirmation: "비밀번호를 다시 입력해 주세요.",
  nickname: "닉네임을 입력해 주세요.",
};

// 형식(pattern)이 맞지 않을 때 브라우저 기본 말풍선 대신 보여줄 문구
const PATTERN_FIELD_MESSAGES = {
  password: "영문 또는 숫자 4~30자로 입력해 주세요.",
};

// 입력칸이 유효하지 않은 이유에 맞는 우리 문구를 고른다. 없으면 undefined(브라우저 기본 안내).
function invalidFieldMessage(input) {
  if (input.validity.valueMissing) return REQUIRED_FIELD_MESSAGES[input.name];
  if (input.validity.patternMismatch) return PATTERN_FIELD_MESSAGES[input.name];
  return undefined;
}

function formatTime(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

// MAJU Signup 화면
export default function Signup() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const consents = state?.signupConsents;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const verification = useEmailVerification();
  const { isVerified, hasCode, pending, resendSeconds } = verification;
  const busy = Boolean(pending) || isSubmitting;
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const [invalidField, setInvalidField] = useState({ name: "", message: "" });

  function handleInvalid(event) {
    const form = event.currentTarget;
    const email = form.elements.namedItem("email");
    if (!email.validity.valid) {
      event.preventDefault();
      if (event.target === email) {
        verification.reset(email.validity.valueMissing
          ? "이메일을 입력해 주세요."
          : "올바른 이메일 주소를 입력해 주세요.");
        email.focus();
      }
      return;
    }

    const field = event.target;
    const firstInvalidField = form.querySelector("input:invalid");
    const message = invalidFieldMessage(firstInvalidField);
    if (message) {
      event.preventDefault();
      if (field === firstInvalidField) {
        setInvalidField({ name: field.name, message });
        setPasswordMismatch(false);
        field.focus();
      }
    }
  }

  function handleFieldChange(event) {
    if (event.target.name === invalidField.name) setInvalidField({ name: "", message: "" });
    if (event.target.name === "passwordConfirmation") setPasswordMismatch(false);
  }

  function handleEmailAction(event) {
    const input = event.currentTarget.form.elements.namedItem("email");
    setError("");
    if (isVerified) {
      verification.reset("", input.value);
      input.focus();
      return;
    }
    if (input.checkValidity()) verification.run("send", input.value.trim());
  }

  function handleConfirm(event) {
    const email = event.currentTarget.form.elements.namedItem("email").value.trim();
    verification.run("confirm", email);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = fields.get("email").trim();
    const verificationToken = verification.tokenFor(email);
    if (!verificationToken) {
      verification.reset("이메일을 먼저 인증해 주세요.", email);
      return;
    }
    const password = fields.get("password");
    if (password !== fields.get("passwordConfirmation")) {
      const confirmation = form.elements.namedItem("passwordConfirmation");
      confirmation.value = "";
      setError("");
      setPasswordMismatch(true);
      confirmation.focus();
      return;
    }

    const nickname = fields.get("nickname").trim();
    const nicknameLength = [...nickname].length;
    if (nicknameLength < 2 || nicknameLength > 15) {
      setError("");
      setInvalidField({ name: "nickname", message: "2~15자로 입력해 주세요." });
      form.elements.namedItem("nickname").focus();
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await signup({ email, password, nickname, verificationToken });
      slideToPage(() => navigate("/signup-done", {
        replace: true, state: { signupCompleted: true, nickname },
      }));
    } catch (error) {
      const reason = error.response?.data?.code;
      if (["INVALID_VERIFICATION_TOKEN", "VERIFICATION_TOKEN_EXPIRED", "DUPLICATE_EMAIL"].includes(reason)) {
        verification.reset(authErrorMessage(error), email);
        form.elements.namedItem("email").focus();
      } else {
        setError(authErrorMessage(error));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!(consents?.age && consents.service && consents.privacy && consents.ai && consents.persona)) {
    return <Navigate to="/signup/terms" replace />;
  }

  return (
    <div className={`phone ${styles.signupPhone}`}>
      <form className={styles.screen} onSubmit={handleSubmit} onInvalid={handleInvalid}>
        <div className={styles.header}>
          <SlideLink
            isBack
            to="/signup/terms"
            state={{ signupConsents: consents }}
            aria-label="뒤로"
            className={styles.backLink}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2A364F"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6"></path>
            </svg>
          </SlideLink>
          <div className={styles.headerTitle}>회원가입</div>
        </div>
        <BubbleScene who={1} size={0.92} />
        <div className={styles.content}>
          <div>
            <div className={styles.title}>MAJU에 오신 걸 환영해요.</div>
            <div className={styles.description}>계정을 만들고 첫 이야기를 시작해 보세요.</div>
          </div>
          <div className={styles.field}>
            <span className={styles.fieldHeading}>
              <label htmlFor="signup-email">이메일 *</label>
              {isVerified && (
                <span id="signup-email-status" role="status" className={styles.emailAvailable}>
                  ✓ 이메일 인증 완료
                </span>
              )}
            </span>
            <div className={styles.emailRow}>
              <input
                id="signup-email" type="email" name="email" autoComplete="email" maxLength={255}
                required readOnly={isVerified || isSubmitting}
                placeholder="사용할 이메일 주소" className={styles.input}
                aria-invalid={Boolean(verification.error && !hasCode)}
                aria-describedby={isVerified || (verification.error && !hasCode) ? "signup-email-status" : undefined}
                onChange={(event) => {
                  verification.reset("", event.target.value);
                  setError("");
                }}
              />
              <button type="button" className={styles.checkEmailButton}
                disabled={busy || resendSeconds > 0} onClick={handleEmailAction}>
                {isVerified ? "변경" : pending === "send" ? "발송 중…"
                  : resendSeconds > 0 ? `${hasCode ? "재발송" : "대기"} ${formatTime(resendSeconds)}`
                  : hasCode ? "재발송" : "인증번호 받기"}
              </button>
            </div>
            {hasCode && (
              <>
                <label htmlFor="signup-code" className={styles.codeLabel}>인증번호 *</label>
                <div className={styles.emailRow}>
                  <div className={styles.codeBox}>
                    <input
                      id="signup-code" type="text" inputMode="numeric" autoComplete="one-time-code"
                      className={styles.input} value={verification.code} placeholder="숫자 6자리"
                      readOnly={busy} aria-describedby="signup-email-status"
                      onChange={(event) => verification.changeCode(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          if (!busy) handleConfirm(event);
                        }
                      }}
                    />
                    <span className={styles.timer} role="timer" aria-label="인증번호 남은 시간">
                      {formatTime(verification.seconds)}
                    </span>
                  </div>
                  <button type="button" className={styles.confirmButton} onClick={handleConfirm}
                    disabled={busy || verification.code.length !== 6}>
                    {pending === "confirm" ? "확인 중…" : "인증 확인"}
                  </button>
                </div>
              </>
            )}
            {verification.error ? (
              <span id="signup-email-status" role="alert" className={styles.formError}>
                {verification.error}
              </span>
            ) : hasCode && (
              <span id="signup-email-status" role="status" className={styles.codeHint}>
                이메일로 보낸 인증번호를 입력해 주세요.
              </span>
            )}
          </div>
          <label className={styles.field}>
            <span className={styles.fieldHeading}>
              <span>비밀번호 *</span>
              {invalidField.name === "password" && (
                <span id="signup-password-required" role="alert" className={styles.formError}>
                  {invalidField.message}
                </span>
              )}
            </span>
            <input type="password" name="password" autoComplete="new-password"
              pattern="[A-Za-z0-9]{4,30}"
              required placeholder="영문 또는 숫자 4~30자" className={styles.input}
              aria-invalid={invalidField.name === "password"}
              aria-describedby={invalidField.name === "password" ? "signup-password-required" : undefined}
              onChange={handleFieldChange} />
          </label>
          <label className={styles.field}>
            <span className={styles.fieldHeading}>
              <span>비밀번호 확인 *</span>
              {passwordMismatch && (
                <span id="signup-password-error" role="alert" className={styles.formError}>
                  비밀번호가 일치하지 않아요.
                </span>
              )}
              {invalidField.name === "passwordConfirmation" && (
                <span id="signup-password-error" role="alert" className={styles.formError}>
                  {invalidField.message}
                </span>
              )}
            </span>
            <input
              type="password"
              name="passwordConfirmation"
              autoComplete="new-password"
              required
              placeholder="비밀번호 다시 입력"
              className={styles.input}
              aria-invalid={passwordMismatch || invalidField.name === "passwordConfirmation"}
              aria-describedby={passwordMismatch || invalidField.name === "passwordConfirmation"
                ? "signup-password-error" : undefined}
              onChange={handleFieldChange}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.fieldHeading}>
              <span>닉네임 *</span>
              {invalidField.name === "nickname" && (
                <span id="signup-nickname-required" role="alert" className={styles.formError}>
                  {invalidField.message}
                </span>
              )}
            </span>
            <input name="nickname" autoComplete="nickname" required
              placeholder="2~15자" className={styles.input}
              aria-invalid={invalidField.name === "nickname"}
              aria-describedby={invalidField.name === "nickname" ? "signup-nickname-required" : undefined}
              onChange={handleFieldChange} />
          </label>
          {error && <div role="alert" className={styles.formError}>{error}</div>}
        </div>
        <div className={styles.footer}>
          <div className={styles.actions}>
            <SlideLink isBack to="/signup/terms" state={{ signupConsents: consents }} className={styles.cancelButton}>
              취소
            </SlideLink>
            <button type="submit" disabled={busy || !isVerified} className={styles.signupButton}>
              {isSubmitting ? "가입 중…" : "가입하기"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
