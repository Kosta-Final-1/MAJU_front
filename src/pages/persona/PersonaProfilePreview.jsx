import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MemoryCard from "../../components/memory/MemoryCard.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import PersonaSummaryCard from "../../components/persona/PersonaSummaryCard.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import usePersonaMemories from "../../hooks/memory/usePersonaMemories.js";
import useDraftPersona from "../../hooks/persona/useDraftPersona.js";
import { topicParticle } from "../../utils/persona/koreanParticle.js";
import { splitSpeechStyle } from "../../utils/persona/speechStyleText.js";
import styles from "./PersonaBasicInfo.module.css";
import cardStyles from "../../components/persona/PersonaSummaryCard.module.css";
import memoryStyles from "../../components/memory/Memory.module.css";
import previewStyles from "./PersonaProfilePreview.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 5;
const STEP_LABEL = "저장하기 전 확인";
const NOT_WRITTEN = "적지 않았어요";

/** 그 사람의 날 목록 자리다. 불러오는 중·실패·비었을 때·목록을 나눠 그린다. */
function DaysSection({ name, memoryState }) {
  const { memories, hasError, retry } = memoryState;
  let body;
  if (hasError) {
    body = (
      <StatusMessage message="기억일을 불러오지 못했어요." isError actionLabel="다시 시도" onAction={retry} />
    );
  } else if (!memories) {
    body = <StatusMessage message="기억일을 불러오는 중이에요." />;
  } else if (memories.length === 0) {
    body = <p className={previewStyles.emptyDays}>아직 등록한 {name}의 날이 없어요</p>;
  } else {
    body = (
      <ul className={memoryStyles.list}>
        {memories.map((memory) => (
          <MemoryCard key={memory.memoryId} memory={memory} />
        ))}
      </ul>
    );
  }
  return (
    <section className={previewStyles.section}>
      <h3 className={previewStyles.sectionTitle}>{name}의 날</h3>
      {body}
    </section>
  );
}

/** 초안이 온 뒤 보여줄 미리보기 본문이다. 사진 자리 → 프로필 카드 → 어떤 사람인지 → 그 사람의 날 순서다. */
function PreviewBody({ draft, memoryState }) {
  const { speechStyles, memo } = splitSpeechStyle(draft.speechStyle);
  const background = draft.backgroundRules?.trim() ?? "";

  return (
    <>
      {/* 사진 API가 아직 없어서 빈 자리만 보여준다. */}
      <div className={previewStyles.photo} role="img" aria-label="프로필 사진 없음">
        📷
      </div>
      <PersonaSummaryCard draft={draft} speechStyles={speechStyles}>
        <p className={`${cardStyles.memoText} ${memo ? "" : cardStyles.emptyText}`}>
          {memo || NOT_WRITTEN}
        </p>
      </PersonaSummaryCard>
      <section className={previewStyles.section}>
        <h3 className={previewStyles.sectionTitle}>
          {draft.name}
          {topicParticle(draft.name)} 어떤 사람인가요
        </h3>
        <p className={`${previewStyles.textBox} ${background ? "" : previewStyles.empty}`}>
          {background || NOT_WRITTEN}
        </p>
      </section>
      <DaysSection name={draft.name} memoryState={memoryState} />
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
  const handleEdit = () => navigate(`${draftUrl}/step/1`, { replace: true });
  const handleBack = () => navigate(`${draftUrl}/step/4`, { replace: true });
  // 다음 화면(대화체 미리보기)에서 예시 대화를 만들고 최종 저장한다.
  const handleNext = (event) => {
    event.preventDefault();
    navigate(`${draftUrl}/chat-preview`, { replace: true });
  };

  return (
    <main className={styles.page}>
      <PersonaStepHeader
        currentStep={CURRENT_STEP}
        totalSteps={TOTAL_STEPS}
        stepLabel={STEP_LABEL}
        onBack={handleBack}
      />
      <h2 className={styles.heading}>저장하기 전에 확인해요.</h2>
      {draft.loadError ? (
        <DraftLoadError draft={draft} />
      ) : !savedDraft ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        <form className={styles.form} onSubmit={handleNext}>
          <PreviewBody draft={savedDraft} memoryState={memoryState} />
          <StepFooter
            submitError=""
            isSubmitting={false}
            onBack={handleEdit}
            backLabel="설정 수정"
            nextLabel="대화체 미리보기"
          />
        </form>
      )}
    </main>
  );
}
