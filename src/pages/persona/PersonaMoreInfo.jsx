import { useNavigate, useParams } from "react-router-dom";
import AvoidTopicSection from "../../components/persona/AvoidTopicSection.jsx";
import BackgroundField from "../../components/persona/BackgroundField.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import usePersonaMoreInfo from "../../hooks/persona/usePersonaMoreInfo.js";
import { subjectParticle } from "../../utils/persona/koreanParticle.js";
import styles from "./PersonaBasicInfo.module.css";
import moreStyles from "../../components/persona/MoreInfo.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 3;
const STEP_LABEL = "더 알려 주기";

/** 페르소나 더 알려 주기 화면: 그 사람이 어떤 사람인지 적고, 먼저 꺼내지 않을 이야기를 고른다. */
export default function PersonaMoreInfo() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { formState, draft, savedDraft, saveState, handleSubmit } = usePersonaMoreInfo(personaId);
  // 2단계로 주소를 바꿔 끼운다. 만들기 단계는 방문 기록 한 칸만 쓰기 때문이다.
  const handleBack = () => navigate(`/personas/drafts/${personaId}/step/2`, { replace: true });
  // 초안이 오기 전에는 이름을 몰라서 "그 사람"으로 보여준다.
  const name = savedDraft?.name ?? "그 사람";

  return (
    <main className={styles.page}>
      <PersonaStepHeader
        currentStep={CURRENT_STEP}
        totalSteps={TOTAL_STEPS}
        stepLabel={STEP_LABEL}
        onBack={handleBack}
      />
      <h2 className={styles.heading}>{name}에 대해 더 알려 주세요.</h2>
      {/* 초안이 오기 전에는 폼을 보여주지 않는다. 다른 칸을 빈 값으로 덮어쓰지 않기 위해서다. */}
      {draft.loadError ? (
        <DraftLoadError draft={draft} />
      ) : !savedDraft ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <p className={moreStyles.intro}>
            적어 준 내용은 {name}
            {subjectParticle(name)} 대화할 때 참고해요. 비워 둬도 괜찮아요.
          </p>
          <BackgroundField
            name={name}
            value={formState.form.backgroundRules}
            errorMessage={formState.errors.backgroundRules}
            onChange={formState.handleBackgroundChange}
          />
          <AvoidTopicSection
            selected={formState.form.avoidTopics}
            onToggle={formState.toggleAvoidTopic}
            onAdd={formState.addAvoidTopic}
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
