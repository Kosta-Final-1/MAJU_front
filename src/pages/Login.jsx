import { useId, useState } from "react";
import styles from "./Login.module.css";

export default function Login({ onLogin, backHref, recoveryHref, signupHref }) {
  const formId = useId();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    setMessage("");
    setIsSubmitting(true);

    try {
      const feedback = await onLogin({
        email: formData.get("email").trim(),
        password: formData.get("password"),
        rememberMe: formData.has("rememberMe"),
      });
      setMessage(feedback ?? "");
    } catch {
      setMessage("로그인할 수 없습니다. 입력 정보를 확인한 뒤 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnavailable = (event) => {
    setMessage(`${event.currentTarget.textContent.trim()} 화면은 아직 연결되지 않았습니다.`);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setMessage("이전 페이지가 없습니다.");
    }
  };

  return (
    <main className={styles.page} aria-labelledby={`${formId}-heading`}>
      <header className={styles.header}>
        {backHref ? (
          <a className={styles.back} href={backHref} aria-label="뒤로 가기" />
        ) : (
          <button
            className={styles.back}
            type="button"
            aria-label="뒤로 가기"
            onClick={handleBack}
          />
        )}
        <span>로그인</span>
      </header>

      <section className={styles.intro}>
        <h1 id={`${formId}-heading`}>다시, 마주하는 시간.</h1>
        <p>기억과 이야기가 이어지는 곳, MAJU</p>
      </section>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor={`${formId}-email`}>이메일</label>
            <input
              id={`${formId}-email`}
              name="email"
              type="email"
              autoComplete="username"
              placeholder="name@example.com"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor={`${formId}-password`}>비밀번호</label>
            <input
              id={`${formId}-password`}
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="비밀번호 입력"
              required
            />
          </div>

          <div className={styles.options}>
            <label className={styles.remember}>
              <input name="rememberMe" type="checkbox" />
              로그인 상태 유지
            </label>
            {recoveryHref ? (
              <a className={styles.link} href={recoveryHref}>비밀번호 찾기</a>
            ) : (
              <button type="button" className={styles.link} onClick={handleUnavailable}>
                비밀번호 찾기
              </button>
            )}
          </div>
        </div>

        <aside className={styles.guide} aria-label="로그인 후 이동 안내">
          로그인 후 가는 곳 · 기존 회원은 마주하기, 첫 회원은 환영 안내를 거쳐
          나의 정보와 페르소나를 등록해요.
        </aside>

        <details className={styles.flow}>
          <summary className={styles.link}>첫 회원 흐름 보기 <span aria-hidden="true">→</span></summary>
          <ol className={styles.steps}>
            <li>환영 안내</li>
            <li>나의 정보 입력</li>
            <li>페르소나 등록</li>
          </ol>
        </details>

        <div className={styles.footer}>
          <p className={styles.status} role="status">{message}</p>
          <button className={styles.submit} type="submit" disabled={isSubmitting}>
            {isSubmitting ? "로그인 중…" : "로그인"}
          </button>
          <p className={styles.signup}>
            처음이세요?{" "}
            {signupHref ? (
              <a className={styles.link} href={signupHref}>회원가입</a>
            ) : (
              <button type="button" className={styles.link} onClick={handleUnavailable}>
                회원가입
              </button>
            )}
          </p>
        </div>
      </form>
    </main>
  );
}
