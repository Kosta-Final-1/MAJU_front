import { useEffect, useRef } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import startHeartScene from "../../components/scene/heartScene.js";
import styles from "./SignupDone.module.css";

const TITLE = "가입을 환영합니다.";

const focusConfirmation = (link) => link?.focus();

// 하트가 작게 떠올라 팡 튀고, 체크가 그려진다
function HeartScene() {
  const fieldRef = useRef(null);
  const iconRef = useRef(null);

  useEffect(() => startHeartScene(iconRef.current, fieldRef.current), []);

  return (
    <div ref={fieldRef} className={styles.scene} aria-hidden="true">
      <div className={styles.aurora}></div>
      <div ref={iconRef} className={styles.icon}>
        <div className={styles.floor}></div>
      </div>
    </div>
  );
}

// MAJU SignupDone 화면
export default function SignupDone() {
  const { state } = useLocation();
  if (!state?.signupCompleted) return <Navigate to="/signup/terms" replace />;

  return (
    <div className="phone">
      <main className={styles.screen}>
        <HeartScene />
        <div className={styles.copy}>
          <p className={styles.label}>회원가입 완료</p>
          <h1 className={styles.title} aria-label={TITLE}>
            {TITLE.split(" ").map((word, wordIndex) => (
              <span key={word} className={styles.word} aria-hidden="true">
                {[...word].map((letter, index) => (
                  <span key={index} className={styles.letter} style={{ "--order": wordIndex * 3 + index }}>
                    {letter}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className={styles.description}>
            이제 로그인하고
            <br />
            마주하는 시간을 시작해 볼까요?
          </p>
        </div>
        <Link
          to="/login"
          state={{ fromApp: true }}
          replace
          ref={focusConfirmation}
          className={styles.confirmButton}
        >
          확인
        </Link>
      </main>
    </div>
  );
}
