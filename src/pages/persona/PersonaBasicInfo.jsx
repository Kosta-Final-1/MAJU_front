import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import BasicInfoCard from "../../components/persona/BasicInfoCard.jsx";
import CategorySection from "../../components/persona/CategorySection.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import useLatestDraft from "../../hooks/persona/useLatestDraft.js";
import usePersonaBasicInfo from "../../hooks/persona/usePersonaBasicInfo.js";
import PhotoPicker from "../../components/image/PhotoPicker.jsx";
import styles from "./PersonaBasicInfo.module.css";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";

// 페르소나 한도를 넘었을 때 실패 문구 끝에 붙이는 링크
const SUBSCRIPTION_LINK = { to: SUBSCRIPTION_PATH, label: "구독 관리로" };

const TOTAL_STEPS = 5;
const CURRENT_STEP = 1;
const STEP_LABEL = "기본 정보";
// 그만두기 팝업 설명. 초안이 있으면 "다음"을 눌러 저장한 단계까지 남고, 새로 만드는 중이면 아직 저장된 것이 없다.
const QUIT_MESSAGE_DRAFT = "'다음'을 눌러 저장한 내용까지 남아 있어요.\n나중에 이어서 만들 수 있어요.";
const QUIT_MESSAGE_NEW = "아직 저장하지 않았어요.\n그만두면 지금 입력한 내용이 사라져요.";

/** 페르소나 기본정보 화면: 이름·호칭·관계·성격을 입력한다. */
export default function PersonaBasicInfo() {
  const navigate = useNavigate();
  // /personas/new에는 없고, /personas/drafts/:personaId/step/1로 돌아왔을 때만 있다.
  const { personaId } = useParams();
  // 만들기 시작 화면에서 카톡 분석 결과를 골랐으면 찾은 내용이 함께 온다. 새로 만들 때만 쓴다.
  const { state } = useLocation();
  const kakaoImport = personaId ? undefined : state?.kakaoImport;
  // 새로 만들 때 초안은 저장됐지만 사진 연결이 실패하면 이 안내와 함께 초안 1단계로 온다.
  const photoError = state?.photoError;
  const { categoryState, formState, draft, isDraftLoading, saveState, handleSubmit } =
    usePersonaBasicInfo(personaId, kakaoImport);
  const [isQuitOpen, setIsQuitOpen] = useState(false);
  // 새로 만들기로 들어왔을 때만 이어 만들 초안이 있는지 본다. "새로 만들기"를 고르면 다시 묻지 않는다.
  const latestDraft = useLatestDraft(!personaId);
  const [isResumeDismissed, setIsResumeDismissed] = useState(false);
  // 이어 만들기 안내는 새로 만들기(/personas/new)에서만 띄운다. 초안을 고치는 중에는 띄우지 않는다.
  const isResumeOpen = !personaId && Boolean(latestDraft) && !isResumeDismissed;
  // 1단계의 뒤로가기는 만들기를 그만두는 것이라 한 번 묻는다.
  const handleBack = () => setIsQuitOpen(true);
  const handleQuit = () => navigate(-1);
  const handleResume = () =>
    navigate(`/personas/drafts/${latestDraft.personaId}/step/1`, { replace: true });

  return (
    <main className={styles.page}>
      <PersonaStepHeader
        currentStep={CURRENT_STEP}
        totalSteps={TOTAL_STEPS}
        stepLabel={STEP_LABEL}
        onBack={handleBack}
      />
      <h2 className={styles.heading}>누구와 마주하고 싶나요?</h2>
      {/* 사진은 고르면 바로 올리고, "다음"을 눌러 초안을 저장할 때 페르소나에 연결한다. */}
      <PhotoPicker
        imageId={formState.form.imageId}
        name={formState.form.name}
        onChange={formState.setImageId}
        disabled={isDraftLoading || saveState.isSubmitting}
      />
      {photoError && (
        <p role="alert" className={styles.photoError}>
          {photoError} 초안은 저장됐어요.
        </p>
      )}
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
            errorLink={saveState.isLimitReached ? SUBSCRIPTION_LINK : null}
            isSubmitting={saveState.isSubmitting}
            onBack={handleBack}
          />
        </form>
      )}
      {isQuitOpen && (
        <ConfirmDialog
          title="페르소나 만들기를 그만둘까요?"
          message={personaId ? QUIT_MESSAGE_DRAFT : QUIT_MESSAGE_NEW}
          cancelLabel="계속 만들기"
          confirmLabel="그만두기"
          onCancel={() => setIsQuitOpen(false)}
          onConfirm={handleQuit}
        />
      )}
      {isResumeOpen && (
        <ConfirmDialog
          title="만들던 페르소나가 있어요"
          message={`"${latestDraft.name}" 이어서 만들까요?`}
          cancelLabel="새로 만들기"
          confirmLabel="이어서 만들기"
          onCancel={() => setIsResumeDismissed(true)}
          onConfirm={handleResume}
        />
      )}
    </main>
  );
}
