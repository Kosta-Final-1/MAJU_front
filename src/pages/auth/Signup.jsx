import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { authErrorMessage, checkEmailAvailability, signup } from "../../api/auth/authApi.js";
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

// MAJU Signup 화면
export default function Signup() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const consents = state?.signupConsents;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailAvailable, setEmailAvailable] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const [invalidField, setInvalidField] = useState({ name: "", message: "" });

  function handleInvalid(event) {
    const form = event.currentTarget;
    const email = form.elements.namedItem("email");
    if (!email.validity.valid) {
      event.preventDefault();
      if (event.target === email) {
        setEmailAvailable(false);
        setEmailError(email.validity.valueMissing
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

  async function handleCheckEmail(event) {
    if (isCheckingEmail || isSubmitting) return;

    const input = event.currentTarget.form.elements.namedItem("email");
    if (!input.checkValidity()) return;

    const email = input.value.trim();
    setEmailError("");
    setEmailAvailable(false);
    setIsCheckingEmail(true);
    try {
      const available = await checkEmailAvailability(email);
      if (input.value.trim() !== email) return;
      if (available) setEmailAvailable(true);
      else setEmailError("이미 사용 중인 이메일입니다.");
    } catch (error) {
      if (input.value.trim() === email) setEmailError(authErrorMessage(error));
    } finally {
      setIsCheckingEmail(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting || isCheckingEmail) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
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
      await signup({ email: fields.get("email").trim(), password, nickname });
      navigate("/signup-done", { replace: true, state: { signupCompleted: true } });
    } catch (error) {
      setError(authErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!(consents?.age && consents.service && consents.privacy && consents.ai && consents.persona)) {
    return <Navigate to="/signup/terms" replace />;
  }

  return (
    <div className="phone">
      <form className={styles.screen} onSubmit={handleSubmit} onInvalid={handleInvalid}>
        <div className={styles.header}>
          <Link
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
          </Link>
          <div className={styles.headerTitle}>회원가입</div>
        </div>
        <div className={styles.content}>
          <div>
            <div className={styles.title}>MAJU에 오신 걸 환영해요.</div>
            <div className={styles.description}>계정을 만들고 첫 이야기를 시작해 보세요.</div>
          </div>
          <div className={styles.field}>
            <span className={styles.fieldHeading}>
              <label htmlFor="signup-email">이메일 *</label>
              {emailError && (
                <span id="signup-email-status" role="alert" className={styles.formError}>
                  {emailError}
                </span>
              )}
              {emailAvailable && (
                <span id="signup-email-status" role="status" className={styles.emailAvailable}>
                  사용할 수 있는 이메일입니다.
                </span>
              )}
            </span>
            <div className={styles.emailRow}>
              <input
                id="signup-email"
                type="email"
                name="email"
                autoComplete="email"
                maxLength={255}
                required
                placeholder="사용할 이메일 주소"
                className={styles.input}
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError || emailAvailable ? "signup-email-status" : undefined}
                onChange={() => {
                  setEmailError("");
                  setEmailAvailable(false);
                }}
              />
              <button type="button" className={styles.checkEmailButton}
                disabled={isCheckingEmail || isSubmitting} onClick={handleCheckEmail}>
                {isCheckingEmail ? "확인 중…" : "중복 확인"}
              </button>
            </div>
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
            <Link to="/signup/terms" state={{ signupConsents: consents }} className={styles.cancelButton}>
              취소
            </Link>
            <button type="submit" disabled={isSubmitting || isCheckingEmail} className={styles.signupButton}>
              {isSubmitting ? "가입 중…" : "가입하기"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
