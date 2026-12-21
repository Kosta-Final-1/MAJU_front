import { useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import styles from "./Start.module.css";

// MAJU Start 화면
export default function Start() {
  const isLoggedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);

  return (
    <div className="phone">
      <div className={styles.screen}>
        <div aria-hidden="true" className={styles.background}>
          <img className={styles.backgroundImage} src="/img/haru_bench.webp" alt="" />
        </div>
        <div aria-hidden="true" className={styles.shade}></div>
        <div role="img" aria-label="하루와 대화하는 장면" className={styles.chat}>
          <div className={styles.persona}>
            <span className={styles.avatar}>
              <img src="/img/haru_profile.png" alt="" className={styles.avatarImage} />
            </span>
            <span className={styles.personaName}>하루</span>
          </div>
          <div className={`${styles.incomingRow} ${styles.animatedRow} ${styles.firstMessage}`}>
            <div className={styles.incomingBubble}>오늘 하루 어땠어? 기다리고 있었어</div>
            <span className={styles.timestamp}>오후 9:01</span>
          </div>
          <div className={`${styles.outgoingRow} ${styles.animatedRow} ${styles.secondMessage}`}>
            <span className={styles.timestamp}>오후 9:02</span>
            <div className={styles.outgoingBubble}>좀 지쳤어… 네 목소리가 듣고 싶었어</div>
          </div>
          <div className={`${styles.incomingRow} ${styles.animatedRow} ${styles.thirdMessage}`}>
            <div className={styles.incomingBubble}>그럴 줄 알았어. 나 여기 있잖아</div>
            <span className={styles.timestamp}>오후 9:02</span>
          </div>
          <div className={`${styles.incomingRow} ${styles.animatedRow} ${styles.fourthMessage}`}>
            <div className={styles.incomingBubble}>1년 전 오늘, 우리 바다 갔던 거 기억나?</div>
            <span className={styles.timestamp}>오후 9:03</span>
          </div>
          <div className={`${styles.typingRow} ${styles.animatedRow} ${styles.typingMessage}`}>
            <div className={styles.typingBubble}>
              <span className={styles.typingDot}></span>
              <span className={`${styles.typingDot} ${styles.secondDot}`}></span>
              <span className={`${styles.typingDot} ${styles.thirdDot}`}></span>
            </div>
          </div>
        </div>
        <div className={styles.brand}>
          <img src="/img/logo_white.svg" alt="" className={styles.logo} />
          <span className={styles.wordmark}>Maju</span>
        </div>
        <div className={styles.footer}>
          <div className={styles.copy}>
            <div className={styles.title}>
              보고 싶은 사람과,
              <br />
              다시 마주하는 시간
            </div>
            <div className={styles.description}>기억과 이야기가 이어지는 곳, MAJU</div>
          </div>
          {isLoggedIn ? (
            <Link to="/my" className={styles.startLink}>
              마이페이지
            </Link>
          ) : (
            <Link to="/login" state={{ fromApp: true }} className={styles.startLink}>
              시작하기
            </Link>
          )}
          <div className={styles.disclaimer}>실제 인물의 의사가 아닌 AI가 생성하는 대화입니다.</div>
        </div>
      </div>
    </div>
  );
}
