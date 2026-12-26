import { useState, useSyncExternalStore } from "react";
import { Navigate } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import { slideInPage } from "../../components/common/pageSlide.js";
import SlideLink from "../../components/common/SlideLink.jsx";
import ChatFlow from "../../components/scene/ChatFlow.jsx";
import PhoneAlerts from "../../components/scene/PhoneAlerts.jsx";
import styles from "./Onboarding.module.css";

// MAJU Onboarding 화면
export default function Onboarding() {
  // i = 지금 보고 있는 장 번호 (0, 1)
  const [i, setI] = useState(0);
  const [x0, setX0] = useState(null);
  const isLoggedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);

  const go = (step) => {
    const next = Math.max(0, Math.min(1, i + step));
    if (next !== i) slideInPage(() => setI(next), step < 0);
  };

  // 좌우로 밀어서 넘기기
  const onDown = (e) => setX0(e.clientX);
  const onUp = (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    setX0(null);
    if (dx < -30) go(1);
    else if (dx > 30) go(-1);
  };

  // 로그인한 사용자는 페르소나를 고르는 마주하기 화면으로 바로 보낸다
  if (isLoggedIn) return <Navigate to="/maju" replace />;

  return (
    <div className="phone">
      <div className={i === 0 ? `${styles.screen} ${styles.chatScreen}` : `${styles.screen} ${styles.alertScreen}`}>
        <div className={styles.topBar}>
          <SlideLink to="/start" className={styles.skipLink}>
            건너뛰기
          </SlideLink>
        </div>
        <div onPointerDown={onDown} onPointerUp={onUp} className={styles.swipeArea}>
          {i === 0 ? (
            <>
              <ChatFlow />
              <div className={styles.copy}>
                <div className={styles.title}>{"그 사람의 말투 그대로\n대화해요"}</div>
                <div className={styles.description}>
                  {"카톡 대화와 추억을 알려주면\n익숙한 말투로 대답해요"}
                </div>
              </div>
            </>
          ) : (
            <>
              <PhoneAlerts />
              <div className={styles.copy}>
                <div className={styles.title}>먼저 말을 걸어줘요</div>
                <div className={styles.description}>
                  {"정한 시간에 안부를 묻고\n생일과 추억의 날도 함께 챙겨요"}
                </div>
              </div>
            </>
          )}
        </div>
        <div className={styles.controls}>
          <div className={styles.pagination} aria-hidden="true">
            {[0, 1].map((n) => (
              <span
                key={n}
                className={n === i ? `${styles.pageDot} ${styles.activeDot}` : styles.pageDot}
              ></span>
            ))}
          </div>
          <div className={styles.navigation}>
            {i > 0 && (
              <button type="button" onClick={() => go(-1)} className={styles.previousButton}>
                이전
              </button>
            )}
            {i === 1 ? (
              <SlideLink to="/start" className={styles.startLink}>시작하기</SlideLink>
            ) : (
              <button type="button" onClick={() => go(1)} className={styles.nextButton}>
                다음
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
