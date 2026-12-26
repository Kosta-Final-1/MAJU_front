import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPersonas } from "../../api/chat/chatApi.js";
import { slideToPage } from "../../components/common/pageSlide.js";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import FriendsScene from "../../components/scene/FriendsScene.jsx";
import { preloadUniverse } from "../../components/scene/universeScene.js";
import usePersonaDetail from "../../hooks/persona/usePersonaDetail.js";
import { andParticle, subjectParticle } from "../../utils/persona/koreanParticle.js";
import paneStyles from "../../components/scene/GlassPane.module.css";
import { isOnboarding } from "../../components/welcome/onboardingFlag.js";
import styles from "./PersonaCreated.module.css";

// 다 만들면 마주하기 홈으로 가서 바로 대화할 수 있게 한다.
const NEXT_PATH = "/maju";
// 환영 순서를 밟는 중에 첫 페르소나를 만들었다면 환영 화면(2/2)으로 돌아가 시작 안내를 보게 한다.
const WELCOME_PATH = "/welcome";
// 반투명 창이 화면을 다 덮고 지금 화면이 사라질 때까지 걸리는 시간(ms). CSS와 맞춘다.
const COVER_TIME = 900;

/** 페르소나 만들기 마지막 화면: 방금 저장한 페르소나가 생겼다고 알려준다. 선톡 켜기 안내는 기능이 없어서 뺐다. */
export default function PersonaCreated() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { persona, loadError, retry } = usePersonaDetail(personaId);
  const [isMoving, setIsMoving] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const movingRef = useRef(false);

  // 마주하기의 3D 우주는 커서 미리 받아 둔다. 실패하면 마주하기에서 다시 받는다.
  useEffect(() => {
    preloadUniverse().catch(() => {});
  }, []);

  // 반투명 창이 올라와 덮은 뒤에 넘어가고, 마주하기 화면에서 창이 사라진다.
  useEffect(() => {
    if (!isLeaving) return undefined;
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : COVER_TIME;
    const timer = setTimeout(() => navigate(NEXT_PATH, { replace: true, state: { fromCreated: true } }), wait);
    return () => clearTimeout(timer);
  }, [isLeaving, navigate]);

  // 완성된 페르소나가 방금 만든 하나뿐이면 첫 사용자다. 목록을 못 불러오면 그냥 마주 홈으로 간다.
  const handleNext = async () => {
    if (movingRef.current) return;
    movingRef.current = true;
    setIsMoving(true);
    try {
      const personas = await getPersonas();
      const activeCount = personas.filter((item) => item.status === "ACTIVE").length;
      if (activeCount === 1 && isOnboarding()) {
        slideToPage(() => navigate(WELCOME_PATH, { replace: true, state: { afterCreate: true } }));
        return;
      }
    } catch {
      // 아래에서 마주 홈으로 보낸다.
    }
    setIsLeaving(true);
  };

  if (loadError || !persona) {
    return (
      <CreateScreen title="" bodyClassName={styles.waiting}>
        <div className={styles.notice}>
          {loadError ? (
            <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
          ) : (
            <StatusMessage message="불러오는 중이에요." />
          )}
        </div>
      </CreateScreen>
    );
  }

  const { name } = persona;
  return (
    <CreateScreen
      title=""
      bodyClassName={isLeaving ? styles.leaving : ""}
      overlay={isLeaving && <div className={paneStyles.rise} />}
      footer={
        <button type="button" className={`${styles.nextButton} ${isLeaving ? styles.leaving : ""}`} onClick={handleNext} disabled={isMoving}>
          {isMoving ? "이동하는 중…" : "마주하기"}
        </button>
      }
    >
      <div className={styles.friends}>
        <FriendsScene isPaired />
      </div>
      <div className={styles.copy}>
        <h1>
          {name}
          {subjectParticle(name)} 생겼어요
        </h1>
        <p>
          이제 {name}
          {andParticle(name)} 마주할 수 있어요
        </p>
      </div>
    </CreateScreen>
  );
}
