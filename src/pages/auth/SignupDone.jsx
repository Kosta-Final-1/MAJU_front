import { useEffect, useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import SlideLink from "../../components/common/SlideLink.jsx";
import startHeartScene from "../../components/scene/heartScene.js";
import styles from "./SignupDone.module.css";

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

// 제목을 한 글자씩 차례로 보여준다. 줄은 되도록 낱말 사이에서 바꾼다.
function WelcomeTitle({ text }) {
  const words = text.split(/\s+/).map((word) => [...word]);

  return (
    <h1 className={styles.title} aria-label={text}>
      {words.map((letters, wordIndex) => {
        const lettersBefore = words.slice(0, wordIndex).flat().length;
        return (
          <span key={wordIndex} className={styles.word} aria-hidden="true">
            {letters.map((letter, index) => (
              <span key={index} className={styles.letter} style={{ "--order": lettersBefore + index }}>
                {letter}
              </span>
            ))}
          </span>
        );
      })}
    </h1>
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
          <WelcomeTitle text={state.nickname ? `${state.nickname}님 가입을 환영합니다.` : "가입을 환영합니다."} />
          <p className={styles.description}>
            이제 로그인하고
            <br />
            마주하는 시간을 시작해 볼까요?
          </p>
        </div>
        <SlideLink
          to="/login"
          state={{ fromApp: true }}
          replace
          ref={focusConfirmation}
          className={styles.confirmButton}
        >
          확인
        </SlideLink>
      </main>
    </div>
  );
}
