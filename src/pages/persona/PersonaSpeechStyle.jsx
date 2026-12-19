import { useNavigate, useParams } from "react-router-dom";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import SpeechPreviewCard from "../../components/persona/SpeechPreviewCard.jsx";
import SpeechStyleSection from "../../components/persona/SpeechStyleSection.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import usePersonaSpeechStyle from "../../hooks/persona/usePersonaSpeechStyle.js";
import styles from "./PersonaBasicInfo.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 2;
const STEP_LABEL = "말투";

/** 페르소나 말투 화면: 말투 칩을 고르고 그 사람 이야기를 메모한다. */
export default function PersonaSpeechStyle() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { categoryState, formState, draft, savedDraft, saveState, handleSubmit } =
    usePersonaSpeechStyle(personaId);
  // 1단계는 "다음"에서 주소를 바꿔 끼워서 방문 기록에 없다. 그래서 뒤로 가기 대신 주소로 보낸다.
  // replace로 바꿔 끼워야 1단계에서 "이전"(뒤로 가기)을 눌렀을 때 이 화면으로 되돌아오지 않는다.
  const handleBack = () => navigate(`/personas/drafts/${personaId}/step/1`, { replace: true });

  return (
    <main className={styles.page}>
      <PersonaStepHeader
        currentStep={CURRENT_STEP}
        totalSteps={TOTAL_STEPS}
        stepLabel={STEP_LABEL}
        onBack={handleBack}
      />
      <h2 className={styles.heading}>익숙한 말투를 담아 주세요.</h2>
      {/* 초안이 오기 전에는 폼을 보여주지 않는다. 다른 칸을 빈 값으로 덮어쓰지 않기 위해서다. */}
      {draft.loadError ? (
        <DraftLoadError draft={draft} />
      ) : !savedDraft ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <SpeechStyleSection
            categories={categoryState.categories}
            hasError={categoryState.hasError}
            onRetry={categoryState.retry}
            selected={formState.form.speechStyles}
            actions={formState}
          />
          <SpeechPreviewCard
            draft={savedDraft}
            speechStyles={formState.form.speechStyles}
            memo={formState.form.memo}
            memoError={formState.errors.memo}
            onMemoChange={formState.handleMemoChange}
          />
          <StepFooter
            submitError={saveState.submitError}
            isSubmitting={saveState.isSubmitting}
            onBack={handleBack}
          />
        </form>
      )}
    </main>
  );
}
