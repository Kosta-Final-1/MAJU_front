import { useState, useSyncExternalStore } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { authErrorMessage, hasActiveSession, login } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import styles from "./Login.module.css";

// MAJU Login 화면
export default function Login() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const { state } = useLocation();
  const isLoggedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);

  function handleInvalid(event) {
    const email = event.currentTarget.elements.namedItem("email");
    if (email.validity.valid) return;

    event.preventDefault();
    if (event.target === email) {
      setEmailError(
        email.validity.valueMissing
          ? "이메일을 입력해 주세요."
          : "올바른 이메일 주소를 입력해 주세요.",
      );
      email.focus();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting || hasActiveSession()) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    setIsSubmitting(true);
    setError("");
    try {
      await login(
        {
          id: fields.get("email").trim(),
          password: fields.get("password"),
        },
        fields.has("remember"),
      );
      form.reset();
    } catch (error) {
      setError(authErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoggedIn || state?.fromApp !== true) {
    return <Navigate to="/start" replace />;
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
          <div className={styles.headerTitle}>로그인</div>
        </div>

        <div className={styles.content}>
          <div>
            <div className={styles.title}>다시, 마주하는 시간.</div>
            <div className={styles.description}>기억과 이야기가 이어지는 곳, MAJU</div>
          </div>
          <label className={styles.field}>
            이메일
            <input
              type="email"
              name="email"
              autoComplete="username"
              maxLength={255}
              required
              placeholder="name@example.com"
              className={styles.input}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "login-email-error" : undefined}
              onChange={() => setEmailError("")}
            />
            {emailError && (
              <span id="login-email-error" role="alert" className={styles.formError}>
                {emailError}
              </span>
            )}
          </label>
          <label className={styles.field}>
            비밀번호
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              placeholder="비밀번호 입력"
              className={styles.input}
            />
          </label>
          <div className={styles.options}>
            <label className={styles.rememberOption}>
              <input type="checkbox" name="remember" className={styles.checkbox} />
              로그인 상태 유지
            </label>
            <span className={styles.recoveryNotice}>
              비밀번호 찾기 준비 중
            </span>
          </div>
        </div>
        <div className={styles.footer}>
          {error && (
            <div role="alert" className={styles.formError}>
              {error}
            </div>
          )}
          <button type="submit" disabled={isSubmitting} className={styles.loginButton}>
            {isSubmitting ? "로그인 중…" : "로그인"}
          </button>
          <div className={styles.signupPrompt}>
            처음이세요?{" "}
            <Link to="/signup/terms" className={styles.signupLink}>
              회원가입
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
