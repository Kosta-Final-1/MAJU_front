import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { slideToPage } from "../../components/common/pageSlide.js";
import PersonaPortrait from "../../components/image/PersonaPortrait.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import Bubble from "../../components/persona/create/Bubble.jsx";
import CreateFooter from "../../components/persona/create/CreateFooter.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import GlassSummary from "../../components/persona/create/GlassSummary.jsx";
import usePersonaMemories from "../../hooks/memory/usePersonaMemories.js";
import useDraftPersona from "../../hooks/persona/useDraftPersona.js";
import { summaryDateText } from "../../utils/memory/memoryDate.js";
import { topicParticle } from "../../utils/persona/koreanParticle.js";
import { splitSpeechStyle } from "../../utils/persona/speechStyleText.js";
import photoStyles from "../../components/persona/create/photo.module.css";
import styles from "./PersonaCreatePreview.module.css";

const CURRENT_STEP = 5;
const NOT_WRITTEN = "적지 않았어요";

/** 그 사람의 날 목록 자리다. 불러오는 중·실패·비었을 때·목록을 나눠 그린다. */
function DaysCard({ memoryState }) {
  const { memories, hasError, retry } = memoryState;
  if (hasError || !memories) {
    return (
      <div className={styles.notice}>
        {hasError ? (
          <StatusMessage message="기억일을 불러오지 못했어요." isError actionLabel="다시 시도" onAction={retry} />
        ) : (
          <StatusMessage message="기억일을 불러오는 중이에요." />
        )}
      </div>
    );
  }
  if (memories.length === 0) return <p className={`${styles.card} ${styles.empty}`}>아직 등록한 날이 없어요</p>;
  return (
    <ul className={styles.card}>
      {memories.map((memory) => (
        <li key={memory.memoryId} className={styles.day}>
          <span>{memory.title}</span>
          <span>{summaryDateText(memory)}</span>
        </li>
      ))}
    </ul>
  );
}

/** 초안이 온 뒤 그리는 본문이다. 요약 카드 → 어떤 사람인지 → 그 사람의 날 순서다. */
function ProfileBody({ draft, memoryState }) {
  const { speechStyles, memo } = splitSpeechStyle(draft.speechStyle);
  const background = draft.backgroundRules?.trim() ?? "";
  return (
    <>
      <GlassSummary draft={draft} speechStyles={speechStyles}>
        <p className={`${styles.memo} ${memo ? "" : styles.empty}`}>{memo || NOT_WRITTEN}</p>
      </GlassSummary>
      <h2 className={styles.subTitle}>
        {draft.name}
        {topicParticle(draft.name)} 어떤 사람인가요
      </h2>
      <p className={`${styles.card} ${background ? "" : styles.empty}`}>{background || NOT_WRITTEN}</p>
      <h2 className={styles.subTitle}>{draft.name}의 날</h2>
      <DaysCard memoryState={memoryState} />
    </>
  );
}

/** 페르소나 만들기 5단계: 저장하기 전에 입력한 내용을 한 화면에서 확인한다. 이 화면은 저장하지 않는다. */
export default function PersonaProfilePreview() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  // null이면 아직 초안이 오지 않은 것이다.
  const [savedDraft, setSavedDraft] = useState(null);
  const draft = useDraftPersona(personaId, setSavedDraft);
  const memoryState = usePersonaMemories(personaId);
  const draftUrl = `/personas/drafts/${personaId}`;
  // "설정 수정"은 1단계부터 다시 고치게 보낸다. 각 단계는 저장된 값을 불러와 채운다.
  const handleEdit = () => slideToPage(() => navigate(`${draftUrl}/step/1`, { replace: true }), true);
  const handleBack = () => slideToPage(() => navigate(`${draftUrl}/step/4`, { replace: true }), true);
  // 다음 화면(대화체 미리보기)에서 예시 대화를 만들고 최종 저장한다.
  const handleNext = (event) => {
    event.preventDefault();
    slideToPage(() => navigate(`${draftUrl}/chat-preview`, { replace: true }));
  };

  return (
    <CreateScreen
      step={CURRENT_STEP}
      onBack={handleBack}
      onSubmit={handleNext}
      footer={
        savedDraft &&
        !draft.loadError && <CreateFooter onBack={handleEdit} backLabel="설정 수정" nextLabel="대화체 미리보기" />
      }
    >
      <div className={photoStyles.preview}>
        {savedDraft?.imageId != null ? (
          <PersonaPortrait imageId={savedDraft.imageId} name="" />
        ) : (
          <Bubble shape="photo" />
        )}
      </div>
      <div className={styles.copy}>
        <h1>저장하기 전에 확인해요</h1>
      </div>
      {draft.loadError ? (
        <div className={styles.notice}>
          <DraftLoadError draft={draft} />
        </div>
      ) : !savedDraft ? (
        <div className={styles.notice}>
          <StatusMessage message="저장한 내용을 불러오는 중이에요." />
        </div>
      ) : (
        <ProfileBody draft={savedDraft} memoryState={memoryState} />
      )}
    </CreateScreen>
  );
}
