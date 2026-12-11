import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authErrorMessage, checkEmailAvailability, signup } from "../features/auth/api/authApi.js";
import styles from "./Signup.module.css";

const REQUIRED_FIELD_MESSAGES = {
  password: "비밀번호를 입력해 주세요.",
  passwordConfirmation: "비밀번호를 다시 입력해 주세요.",
  nickname: "닉네임을 입력해 주세요.",
};

// MAJU Signup 화면
export default function Signup() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailAvailable, setEmailAvailable] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const [missingField, setMissingField] = useState("");
  const [invalidConsent, setInvalidConsent] = useState("");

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
    if (firstInvalidField.validity.valueMissing && REQUIRED_FIELD_MESSAGES[firstInvalidField.name]) {
      event.preventDefault();
      if (field === firstInvalidField) {
        setMissingField(field.name);
        setPasswordMismatch(false);
        field.focus();
      }
      return;
    }

    if (field.type !== "checkbox") return;
    event.preventDefault();
    if (field !== firstInvalidField) return;
    setInvalidConsent(field.name);
    field.focus();
  }

  function handleFieldChange(event) {
    if (event.target.name === missingField) setMissingField("");
    if (event.target.name === "passwordConfirmation") setPasswordMismatch(false);
  }

  function handleConsentChange(event) {
    if (event.target.name === invalidConsent && event.target.checked) setInvalidConsent("");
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
      setError("닉네임은 2~15자로 입력해 주세요.");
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

  return (
    <div className="phone">
      <form className={styles.screen} onSubmit={handleSubmit} onInvalid={handleInvalid}>
        <div className={styles.header}>
          <Link to="/start" aria-label="뒤로" className={styles.backLink}>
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
            <label htmlFor="signup-email">이메일 *</label>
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
          </div>
          <label className={styles.field}>
            비밀번호 *
            <input type="password" name="password" autoComplete="new-password"
              pattern="[A-Za-z0-9]{4,30}" title="영문 또는 숫자 4~30자"
              required placeholder="영문 또는 숫자 4~30자" className={styles.input}
              aria-invalid={missingField === "password"}
              aria-describedby={missingField === "password" ? "signup-password-required" : undefined}
              onChange={handleFieldChange} />
            {missingField === "password" && (
              <span id="signup-password-required" role="alert" className={styles.formError}>
                {REQUIRED_FIELD_MESSAGES.password}
              </span>
            )}
          </label>
          <label className={styles.field}>
            <span className={styles.fieldHeading}>
              <span>비밀번호 확인 *</span>
              {passwordMismatch && (
                <span id="signup-password-error" role="alert" className={styles.formError}>
                  비밀번호가 일치하지 않아요.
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
              aria-invalid={passwordMismatch || missingField === "passwordConfirmation"}
              aria-describedby={passwordMismatch || missingField === "passwordConfirmation"
                ? "signup-password-error" : undefined}
              onChange={handleFieldChange}
            />
            {missingField === "passwordConfirmation" && (
              <span id="signup-password-error" role="alert" className={styles.formError}>
                {REQUIRED_FIELD_MESSAGES.passwordConfirmation}
              </span>
            )}
          </label>
          <label className={styles.field}>
            닉네임 *
            <input name="nickname" autoComplete="nickname" required
              placeholder="2~15자" className={styles.input}
              aria-invalid={missingField === "nickname"}
              aria-describedby={missingField === "nickname" ? "signup-nickname-required" : undefined}
              onChange={handleFieldChange} />
            {missingField === "nickname" && (
              <span id="signup-nickname-required" role="alert" className={styles.formError}>
                {REQUIRED_FIELD_MESSAGES.nickname}
              </span>
            )}
          </label>
          <label className={styles.consent}>
            <input
              type="checkbox"
              name="termsConsent"
              required
              className={styles.checkbox}
              aria-invalid={invalidConsent === "termsConsent"}
              onChange={handleConsentChange}
            />
            <span>[필수] 이용약관 및 개인정보 처리 안내 확인</span>
          </label>
          <label className={styles.consent}>
            <input
              type="checkbox"
              name="aiConsent"
              required
              className={styles.checkbox}
              aria-invalid={invalidConsent === "aiConsent"}
              onChange={handleConsentChange}
            />
            <span>[필수] 대화 상대가 실제 인물이 아닌 AI임을 확인했어요</span>
          </label>
          {error && <div role="alert" className={styles.formError}>{error}</div>}
        </div>
        <div className={styles.footer}>
          <div className={styles.actions}>
            <Link to="/start" className={styles.cancelButton}>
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
