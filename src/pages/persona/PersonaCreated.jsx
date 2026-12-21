import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPersonas } from "../../api/chat/chatApi.js";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import usePersonaDetail from "../../hooks/persona/usePersonaDetail.js";
import { andParticle, subjectParticle } from "../../utils/persona/koreanParticle.js";
import PersonaPortrait from "../../components/image/PersonaPortrait.jsx";
import styles from "./PersonaCreated.module.css";

// 다 만들면 마주하기 홈으로 가서 바로 대화할 수 있게 한다.
const NEXT_PATH = "/maju";
// 첫 페르소나였다면 환영 화면(2/2)으로 돌아가 시작 안내를 보게 한다.
const WELCOME_PATH = "/welcome";

/** 페르소나 만들기 마지막 화면: 방금 저장한 페르소나가 생겼다고 알려준다. 선톡 켜기 안내는 기능이 없어서 뺐다. */
export default function PersonaCreated() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { persona, loadError, retry } = usePersonaDetail(personaId);
  const [isMoving, setIsMoving] = useState(false);
  const movingRef = useRef(false);

  // 완성된 페르소나가 방금 만든 하나뿐이면 첫 사용자다. 목록을 못 불러오면 그냥 마주 홈으로 간다.
  const handleNext = async () => {
    if (movingRef.current) return;
    movingRef.current = true;
    setIsMoving(true);
    try {
      const personas = await getPersonas();
      const activeCount = personas.filter((item) => item.status === "ACTIVE").length;
      if (activeCount === 1) {
        navigate(WELCOME_PATH, { replace: true, state: { afterCreate: true } });
        return;
      }
    } catch {
      // 아래에서 마주 홈으로 보낸다.
    }
    navigate(NEXT_PATH, { replace: true });
  };

  if (loadError) {
    return (
      <main className={styles.page}>
        <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
      </main>
    );
  }
  if (!persona) {
    return (
      <main className={styles.page}>
        <StatusMessage message="불러오는 중이에요." />
      </main>
    );
  }

  const { name } = persona;
  return (
    <main className={styles.page}>
      <div className={styles.center}>
        <span className={styles.avatar} aria-hidden="true">
          <PersonaPortrait imageId={persona.imageId} name={name} />
        </span>
        <h1 className={styles.title}>
          {name}
          {subjectParticle(name)} 생겼어요
        </h1>
        <p className={styles.text}>
          이제 {name}
          {andParticle(name)} 마주할 수 있어요.
        </p>
      </div>
      <button type="button" className={styles.nextButton} onClick={handleNext} disabled={isMoving}>
        {isMoving ? "이동하는 중…" : "마주하기"}
      </button>
    </main>
  );
}
