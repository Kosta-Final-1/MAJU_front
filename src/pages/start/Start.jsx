import { useSyncExternalStore } from "react";
import { Navigate } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import SlideLink from "../../components/common/SlideLink.jsx";
import BubbleScene from "../../components/scene/BubbleScene.jsx";
import styles from "./Start.module.css";

// 페르소나는 누구든 될 수 있다: 안경 쓴 할머니, 귀 달린 반려동물, 별 머리핀을 한 캐릭터
const CAST = [
  { tint: [0.6, 0.5, 0.82], prop: 0 },
  { tint: [0.84, 0.66, 0.47], prop: 1 },
  { tint: [0.3, 0.64, 0.66], prop: 2 },
];
const FEATURES = [
  {
    title: "보고 싶은 사람을 닮은 대화 상대예요",
    text: "가족, 친구, 그리운 사람, 좋아하는 캐릭터까지 페르소나로 만날 수 있어요",
    icon: "M12 4.2c4.7 0 8.3 3.2 8.3 7.3s-3.6 7.3-8.3 7.3c-1 0-2-.15-2.9-.42L4.6 20l1.2-3.4C4.4 15.3 3.7 13.5 3.7 11.5 3.7 7.4 7.3 4.2 12 4.2zM8.6 11.6h.01M12 11.6h.01M15.4 11.6h.01",
  },
  {
    title: "알려줄수록 더 닮아가요",
    text: "성격과 말투를 적거나 카톡 대화를 올리면, 익숙한 말투를 찾아 대답해요",
    icon: "M10 13.5a4.2 4.2 0 0 0 6.3.45l2.5-2.5a4.2 4.2 0 0 0-5.94-5.94l-1.43 1.42M14 10.5a4.2 4.2 0 0 0-6.3-.45l-2.5 2.5a4.2 4.2 0 0 0 5.94 5.94l1.42-1.42",
  },
  {
    title: "소중한 날을 함께 챙겨요",
    text: "생일과 추억이 담긴 날을 기억해 두었다가, 그날이 오면 먼저 말을 걸어요",
    icon: "M12 6.8C10.5 5.5 8.4 5 4 5v13c4.4 0 6.5.5 8 1.8 1.5-1.3 3.6-1.8 8-1.8V5c-4.4 0-6.5.5-8 1.8zM12 6.8v13",
  },
];

// MAJU Start 화면
export default function Start() {
  const isLoggedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);

  // 로그인한 사용자는 페르소나를 고르는 마주하기 화면으로 바로 보낸다
  if (isLoggedIn) return <Navigate to="/maju" replace />;

  return (
    <div className="phone">
      <div className={styles.screen}>
        <BubbleScene look={0.2} cast={CAST} size={1.1} fit={170} />
        <h1 className={styles.title}>페르소나는 누구인가요?</h1>
        <ul className={styles.features}>
          {FEATURES.map(({ title, text, icon }) => (
            <li key={title} className={styles.feature}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={icon}></path>
              </svg>
              <div>
                <h2 className={styles.featureTitle}>{title}</h2>
                <p className={styles.featureText}>{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.footer}>
          <div className={styles.disclaimer}>
            페르소나의 말은 AI가 만든 것으로, 실제 그 사람의 말이 아니에요.
          </div>
          <SlideLink to="/login" state={{ fromApp: true }} className={styles.startLink}>
            시작하기
          </SlideLink>
        </div>
      </div>
    </div>
  );
}
