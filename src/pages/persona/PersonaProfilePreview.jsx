import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import PersonaProfileBody from "../../components/persona/PersonaProfileBody.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import usePersonaMemories from "../../hooks/memory/usePersonaMemories.js";
import useDraftPersona from "../../hooks/persona/useDraftPersona.js";
import styles from "./PersonaBasicInfo.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 5;
const STEP_LABEL = "저장하기 전 확인";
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
          <PersonaProfileBody draft={savedDraft} memoryState={memoryState} />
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
