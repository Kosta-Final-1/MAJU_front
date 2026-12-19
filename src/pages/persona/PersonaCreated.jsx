import { useNavigate, useParams } from "react-router-dom";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import usePersonaDetail from "../../hooks/persona/usePersonaDetail.js";
import { andParticle, subjectParticle } from "../../utils/persona/koreanParticle.js";
import styles from "./PersonaCreated.module.css";

// 다 만들면 마주하기 홈으로 가서 바로 대화할 수 있게 한다.
const NEXT_PATH = "/maju";

/** 페르소나 만들기 마지막 화면: 방금 저장한 페르소나가 생겼다고 알려준다. 선톡 켜기 안내는 기능이 없어서 뺐다. */
export default function PersonaCreated() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { persona, loadError, retry } = usePersonaDetail(personaId);
  const handleNext = () => navigate(NEXT_PATH, { replace: true });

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
        {/* 사진 API가 없어서 이름 첫 글자로 대신한다. */}
        <span className={styles.avatar} aria-hidden="true">
          {[...name][0]}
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
      <button type="button" className={styles.nextButton} onClick={handleNext}>
        마주하기
      </button>
    </main>
  );
}
