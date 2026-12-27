import { useRef, useState, useSyncExternalStore } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useGoBack from "../../hooks/common/useGoBack.js";
import {
  authErrorMessage,
  hasActiveSession,
  login,
  LoginSessionChangedError,
} from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import SlideLink from "../../components/common/SlideLink.jsx";
import BubbleScene from "../../components/scene/BubbleScene.jsx";
import styles from "./Login.module.css";

// MAJU Login 화면
export default function Login() {
  const submitInFlight = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [hasSessionConflict, setHasSessionConflict] = useState(false);
  const [emailError, setEmailError] = useState("");
  const { goBack } = useGoBack("/start");
  const [passwordError, setPasswordError] = useState("");
  const { state } = useLocation();
  const isLoggedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);

  // 브라우저 기본 말풍선 대신 우리 문구를 라벨 옆에 보여준다. 이메일을 먼저 검사한다.
  function handleInvalid(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.elements.namedItem("email");
    if (!email.validity.valid) {
      if (event.target === email) {
        setEmailError(
          email.validity.valueMissing
            ? "이메일을 입력해 주세요."
            : "올바른 이메일 주소를 입력해 주세요.",
        );
        email.focus();
      }
      return;
    }

    const password = form.elements.namedItem("password");
    if (event.target === password) {
      setPasswordError("비밀번호를 입력해 주세요.");
      password.focus();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitInFlight.current || isLoggedIn) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    submitInFlight.current = true;
    setIsSubmitting(true);
    setError("");
    setHasSessionConflict(false);
    try {
      await login(
        {
          id: fields.get("email").trim(),
          password: fields.get("password"),
        },
        fields.has("remember"), //로그인 유지 여부
      );
    } catch (error) {
      if (error instanceof LoginSessionChangedError) {
        form.elements.namedItem("password").value = "";
        setHasSessionConflict(true);
        return;
      }
      setError(authErrorMessage(error));
    } finally {
      submitInFlight.current = false;
      setIsSubmitting(false);
    }
  }

  if (state?.fromApp !== true) {
    return <Navigate to="/start" replace />;
  }
  if (isLoggedIn && !isSubmitting && !hasSessionConflict) {
    const returnTo = state.returnTo;
    const isInternalPath =
      typeof returnTo?.pathname === "string" &&
      returnTo.pathname.startsWith("/") &&
      !returnTo.pathname.startsWith("//") &&
      !returnTo.pathname.includes("\\");
    // 돌아갈 곳이 없으면 환영 화면으로 간다. 완성된 페르소나가 있으면 환영 화면이 다시 /maju로 보낸다.
    return <Navigate to={isInternalPath ? returnTo : "/welcome"} replace />;
  }

  return (
    <div className="phone">
      <form className={styles.screen} onSubmit={handleSubmit} onInvalid={handleInvalid}>
        <div className={styles.header}>
          <SlideLink to="/start" replace isBack onSlide={goBack} aria-label="뒤로" className={styles.backLink}>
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
          <div className={styles.headerTitle}>로그인</div>
        </div>
        <BubbleScene who={-1} size={1.05} />

        <div className={styles.content}>
          <div>
            <div className={styles.title}>다시, 마주하는 시간.</div>
            <div className={styles.description}>기억과 이야기가 이어지는 곳, MAJU</div>
          </div>
          <label className={styles.field}>
            <span className={styles.fieldHeading}>
              <span>이메일</span>
              {emailError && (
                <span id="login-email-error" role="alert" className={styles.formError}>
                  {emailError}
                </span>
              )}
            </span>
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
          </label>
          <label className={styles.field}>
            <span className={styles.fieldHeading}>
              <span>비밀번호</span>
              {passwordError && (
                <span id="login-password-error" role="alert" className={styles.formError}>
                  {passwordError}
                </span>
              )}
            </span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              placeholder="비밀번호 입력"
              className={styles.input}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? "login-password-error" : undefined}
              onChange={() => setPasswordError("")}
            />
          </label>
          <div className={styles.options}>
            <label className={styles.rememberOption}>
              <input type="checkbox" name="remember" className={styles.checkbox} />
              로그인 상태 유지
            </label>
            <SlideLink to="/password-reset" className={styles.recoveryLink}>비밀번호 찾기</SlideLink>
          </div>
        </div>
        <div className={styles.footer}>
          {hasSessionConflict && (
            <div role="alert" className={styles.formError}>
              다른 탭에서 로그인 상태가 변경되어 이 로그인 요청을 완료하지 않았어요.
              {isLoggedIn
                ? " 시작 화면에서 현재 로그인 상태를 확인해 주세요."
                : " 다시 시도해 주세요."}
            </div>
          )}
          {error && (
            <div role="alert" className={styles.formError}>
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={isSubmitting || isLoggedIn}
            className={styles.loginButton}
          >
            {isSubmitting ? "로그인 중…" : "로그인"}
          </button>
          <div className={styles.signupPrompt}>
            처음이세요?{" "}
            <SlideLink to="/signup/terms" className={styles.signupLink}>
              회원가입
            </SlideLink>
          </div>
        </div>
      </form>
    </div>
  );
}
