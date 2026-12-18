import { useNavigate, useParams } from "react-router-dom";
import BasicInfoCard from "../../components/persona/BasicInfoCard.jsx";
import CategorySection from "../../components/persona/CategorySection.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import usePersonaBasicInfo from "../../hooks/persona/usePersonaBasicInfo.js";
import styles from "./PersonaBasicInfo.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 1;
const STEP_LABEL = "기본 정보";

/**
 * 초안을 불러오지 못했을 때 보여준다. 없는 초안(404)이면 다시 불러와도 소용없어서 새로 만들기로 보낸다.
 * replace로 이동해서 뒤로 가기를 눌러도 이 실패 화면으로 돌아오지 않는다.
 */
function DraftLoadError({ draft }) {
  const navigate = useNavigate();

  if (draft.isNotFound) {
    return (
      <StatusMessage
        message={draft.loadError}
        isError
        actionLabel="새로 만들기"
        onAction={() => navigate("/personas/new", { replace: true })}
      />
    );
  }
  return (
    <StatusMessage message={draft.loadError} isError actionLabel="다시 시도" onAction={draft.retry} />
  );
}

/** 페르소나 기본정보 화면: 이름·호칭·관계·성격을 입력한다. */
export default function PersonaBasicInfo() {
  const navigate = useNavigate();
  // /personas/new에는 없고, /personas/drafts/:personaId/step/1로 돌아왔을 때만 있다.
  const { personaId } = useParams();
  const { categoryState, formState, draft, isDraftLoading, saveState, handleSubmit } =
    usePersonaBasicInfo(personaId);
  const handleBack = () => navigate(-1);

  return (
    <main className={styles.page}>
      <PersonaStepHeader
        currentStep={CURRENT_STEP}
        totalSteps={TOTAL_STEPS}
        stepLabel={STEP_LABEL}
        onBack={handleBack}
      />
      <h2 className={styles.heading}>누구와 마주하고 싶나요?</h2>
      {/* 사진 업로드 API가 아직 없어서 자리만 둔다. */}
      <button type="button" className={styles.photo} disabled aria-label="사진 등록(준비중)">
        <span aria-hidden="true">📷</span>
        <span className={styles.photoLabel}>사진 등록</span>
      </button>
      {/* 초안을 불러오는 동안이나 실패했을 때는 빈 폼을 보여주지 않는다. 빈 폼으로 저장하면 초안을 빈 값으로 덮어쓰기 때문이다. */}
      {draft.loadError ? (
        <DraftLoadError draft={draft} />
      ) : isDraftLoading ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        // 브라우저 기본 검사를 끄고(noValidate) 직접 검사한다. 공백만 넣은 값도 막기 위해서다.
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <BasicInfoCard
            form={formState.form}
            errors={formState.errors}
            onChange={formState.handleChange}
          />
          <CategorySection
            categories={categoryState.categories}
            hasError={categoryState.hasError}
            onRetry={categoryState.retry}
            form={formState.form}
            errors={formState.errors}
            actions={formState}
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
