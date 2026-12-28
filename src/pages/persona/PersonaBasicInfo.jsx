import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import PhotoPicker from "../../components/image/PhotoPicker.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import Bubble from "../../components/persona/create/Bubble.jsx";
import CategoryStatus from "../../components/persona/create/CategoryStatus.jsx";
import CreateFooter from "../../components/persona/create/CreateFooter.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import NameFields from "../../components/persona/create/NameFields.jsx";
import PickRow from "../../components/persona/create/PickRow.jsx";
import PickSheet from "../../components/persona/create/PickSheet.jsx";
import useLatestDraft from "../../hooks/persona/useLatestDraft.js";
import useToneSearch, { useHoldTonePopup } from "../../hooks/persona/useToneSearch.js";
import usePersonaBasicInfo from "../../hooks/persona/usePersonaBasicInfo.js";
import photoStyles from "../../components/persona/create/photo.module.css";
import styles from "../../components/persona/create/CreateScreen.module.css";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";
import { clearAppliedTone, isToneTarget } from "../../utils/persona/toneSearch.js";

// 페르소나 한도를 넘었을 때 실패 문구 끝에 붙이는 링크
const SUBSCRIPTION_LINK = { to: SUBSCRIPTION_PATH, label: "구독 관리로" };

const CURRENT_STEP = 1;
const PICK_HINT = "여러 개 골라도 괜찮아요";
// 그만두기 팝업 설명. 초안이 있으면 "다음"을 눌러 저장한 단계까지 남고, 새로 만드는 중이면 아직 저장된 것이 없다.
const QUIT_MESSAGE_DRAFT = "'다음'을 눌러 저장한 내용까지 남아 있어요.\n나중에 이어서 만들 수 있어요.";
const QUIT_MESSAGE_NEW = "아직 저장하지 않았어요.\n그만두면 지금 입력한 내용이 사라져요.";

/** 관계·성격 고르기 시트에 넘길 내용을 만든다. 관계는 직접 입력을 하나만 둘 수 있다. */
function getPicks(categories, formState) {
  const { form } = formState;
  const customName = form.customRelationship.trim();
  return {
    relationship: {
      title: "관계",
      hint: PICK_HINT,
      placeholder: "예: 선생님, 직장 동료",
      options: categories.relationships,
      selected: form.relationships,
      onToggle: formState.toggleRelationship,
      onAdd: (name) => {
        formState.handleChange({ target: { name: "customRelationship", value: name } });
        if (!form.isCustomRelationship) formState.toggleCustomRelationship();
      },
      single: { name: customName, isOn: form.isCustomRelationship, onToggle: formState.toggleCustomRelationship },
    },
    personality: {
      title: "성격",
      hint: PICK_HINT,
      placeholder: "예: 책임감 강한, 눈물 많은",
      options: categories.personalities,
      selected: form.personalities,
      onToggle: formState.togglePersonality,
      onAdd: formState.addPersonality,
    },
  };
}

/** 페르소나 기본정보 화면: 이름·호칭·관계·성격을 입력한다. */
export default function PersonaBasicInfo() {
  const navigate = useNavigate();
  // /personas/new에는 없고, /personas/drafts/:personaId/step/1로 돌아왔을 때만 있다.
  const { personaId } = useParams();
  const { state } = useLocation();
  // 새 페르소나의 말투를 찾고 있으면 카톡에서 고른 이름을 미리 채운다.
  const toneSearch = useToneSearch();
  const speakerName = !personaId && isToneTarget(toneSearch?.target, null) ? toneSearch.speakerName : "";
  // 새로 만들 때 초안은 저장됐지만 사진 연결이 실패하면 이 안내와 함께 초안 1단계로 온다.
  const photoError = state?.photoError;
  const { categoryState, formState, draft, isDraftLoading, isFinding, saveState, handleSubmit } =
    usePersonaBasicInfo(personaId, speakerName);
  const [isQuitOpen, setIsQuitOpen] = useState(false);
  // 고르기 시트에 보여줄 묶음. 시트가 내려가는 동안에도 내용이 남도록 열림 여부와 따로 둔다.
  const [pickName, setPickName] = useState("relationship");
  const [isPickOpen, setIsPickOpen] = useState(false);
  // 새로 만들기로 들어왔을 때만 이어 만들 초안이 있는지 본다. "새로 만들기"를 고르거나 말투를 찾던 중이면 묻지 않는다.
  const latestDraft = useLatestDraft(!personaId);
  const [isResumeDismissed, setIsResumeDismissed] = useState(Boolean(speakerName));
  // 이어 만들기 안내는 새로 만들기(/personas/new)에서만 띄운다. 초안을 고치는 중에는 띄우지 않는다.
  const isResumeOpen = !personaId && Boolean(latestDraft) && !isResumeDismissed;
  // 1단계의 뒤로가기는 만들기를 그만두는 것이라 한 번 묻는다.
  const handleBack = () => setIsQuitOpen(true);
  const handleQuit = () => {
    // 저장하지 않고 그만두면 적용한 말투도 버린다. 다음에 만드는 페르소나에 섞이지 않게 하기 위해서다.
    if (!personaId && speakerName) clearAppliedTone(toneSearch.jobId);
    slideToPage(() => navigate(-1), true);
  };
  // 고르거나 답하는 중에는 완료 팝업을 미룬다.
  useHoldTonePopup(isPickOpen || isQuitOpen || isResumeOpen);
  const handleResume = () =>
    slideToPage(() => navigate(`/personas/drafts/${latestDraft.personaId}/step/1`, { replace: true }));

  const { form, errors } = formState;
  const { categories } = categoryState;
  const picks = categories && getPicks(categories, formState);
  const customName = form.isCustomRelationship ? form.customRelationship.trim() : "";
  // 초안을 불러오는 동안이나 실패했을 때는 빈 폼을 보여주지 않는다. 빈 폼으로 저장하면 초안을 빈 값으로 덮어쓰기 때문이다.
  const isFormReady = !draft.loadError && !isDraftLoading;
  const openPick = (name) => {
    setPickName(name);
    setIsPickOpen(true);
  };

  return (
    <CreateScreen
      step={CURRENT_STEP}
      onBack={handleBack}
      onSubmit={handleSubmit}
      isSheetOpen={isPickOpen}
      footer={
        isFormReady && (
          <CreateFooter
            submitError={saveState.submitError}
            errorLink={saveState.isLimitReached ? SUBSCRIPTION_LINK : null}
            isSubmitting={saveState.isSubmitting}
            onBack={handleBack}
          />
        )
      }
      overlay={
        <>
          {picks && <PickSheet isOpen={isPickOpen} pick={picks[pickName]} onClose={() => setIsPickOpen(false)} />}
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
        </>
      }
    >
      {/* 사진은 고르면 바로 올리고, "다음"을 눌러 초안을 저장할 때 페르소나에 연결한다. */}
      <PhotoPicker
        imageId={form.imageId}
        name={form.name}
        onChange={formState.setImageId}
        disabled={isDraftLoading || saveState.isSubmitting}
        look={photoStyles}
        empty={<Bubble shape="photo" />}
      />
      {photoError && (
        <p role="alert" className={photoStyles.error}>
          {photoError} 초안은 저장됐어요.
        </p>
      )}
      <div className={styles.copy}>
        <h1>누구와 마주하고 싶나요?</h1>
        {isFinding && <p>말투를 찾는 동안 나머지를 적어 주세요</p>}
      </div>
      {draft.loadError ? (
        <div className={styles.notice}>
          <DraftLoadError draft={draft} />
        </div>
      ) : isDraftLoading ? (
        <div className={styles.notice}>
          <StatusMessage message="저장한 내용을 불러오는 중이에요." />
        </div>
      ) : (
        <>
          <NameFields form={form} errors={errors} onChange={formState.handleChange} />
          {picks ? (
            <>
              <PickRow
                title="관계"
                isRequired
                names={customName ? [...form.relationships, customName] : form.relationships}
                errorMessage={errors.relationships ?? errors.customRelationship}
                onOpen={() => openPick("relationship")}
              />
              <PickRow
                title="성격"
                names={form.personalities}
                isFinding={isFinding}
                onOpen={() => openPick("personality")}
              />
            </>
          ) : (
            <CategoryStatus categoryState={categoryState} />
          )}
        </>
      )}
    </CreateScreen>
  );
}
