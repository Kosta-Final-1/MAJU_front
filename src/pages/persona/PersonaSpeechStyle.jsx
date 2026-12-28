import { useId, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { slideToPage } from "../../components/common/pageSlide.js";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import Bubble from "../../components/persona/create/Bubble.jsx";
import CategoryStatus from "../../components/persona/create/CategoryStatus.jsx";
import CreateFooter from "../../components/persona/create/CreateFooter.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import GlassSummary from "../../components/persona/create/GlassSummary.jsx";
import PickRow from "../../components/persona/create/PickRow.jsx";
import PickSheet from "../../components/persona/create/PickSheet.jsx";
import usePersonaSpeechStyle from "../../hooks/persona/usePersonaSpeechStyle.js";
import { useHoldTonePopup } from "../../hooks/persona/useToneSearch.js";
import styles from "./PersonaSpeechStyle.module.css";

const CURRENT_STEP = 2;

/** 페르소나 말투 화면: 말투 칩을 고르고 그 사람 이야기를 메모한다. */
export default function PersonaSpeechStyle() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { categoryState, formState, draft, savedDraft, isFinding, saveState, handleSubmit } =
    usePersonaSpeechStyle(personaId);
  const [isPickOpen, setIsPickOpen] = useState(false);
  useHoldTonePopup(isPickOpen);
  const errorId = useId();
  // 1단계는 "다음"에서 주소를 바꿔 끼워서 방문 기록에 없다. 그래서 뒤로 가기 대신 주소로 보낸다.
  // replace로 바꿔 끼워야 1단계에서 "이전"(뒤로 가기)을 눌렀을 때 이 화면으로 되돌아오지 않는다.
  const handleBack = () =>
    slideToPage(() => navigate(`/personas/drafts/${personaId}/step/1`, { replace: true }), true);

  const { form, errors } = formState;
  const { categories } = categoryState;
  // 초안이 오기 전에는 폼을 보여주지 않는다. 다른 칸을 빈 값으로 덮어쓰지 않기 위해서다.
  const isFormReady = !draft.loadError && Boolean(savedDraft);

  return (
    <CreateScreen
      step={CURRENT_STEP}
      onBack={handleBack}
      onSubmit={handleSubmit}
      isSheetOpen={isPickOpen}
      footer={
        isFormReady && (
          <CreateFooter submitError={saveState.submitError} isSubmitting={saveState.isSubmitting} onBack={handleBack} />
        )
      }
      overlay={
        categories && (
          <PickSheet
            isOpen={isPickOpen}
            onClose={() => setIsPickOpen(false)}
            pick={{
              title: "말투",
              hint: "여러 개 골라도 괜찮아요",
              placeholder: "예: 부산 사투리, 영어 섞어 말함",
              options: categories.speechStyles,
              selected: form.speechStyles,
              onToggle: formState.toggleSpeechStyle,
              onAdd: formState.addSpeechStyle,
            }}
          />
        )
      }
    >
      <Bubble />
      <div className={styles.copy}>
        <h1>익숙한 말투를 담아 주세요</h1>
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
        <>
          {categories ? (
            <PickRow title="말투" names={form.speechStyles} isFinding={isFinding} onOpen={() => setIsPickOpen(true)} />
          ) : (
            <CategoryStatus categoryState={categoryState} />
          )}
          <h2 className={styles.previewTitle}>페르소나 미리보기</h2>
          <GlassSummary draft={savedDraft} speechStyles={form.speechStyles} className={styles.summary}>
            <textarea
              className={styles.memo}
              rows={3}
              value={form.memo}
              onChange={formState.handleMemoChange}
              placeholder={'더 알려주고 싶은 그 사람 이야기 (예: "밥은 먹었어?"를 자주 말해요)'}
              aria-label="더 알려주고 싶은 그 사람 이야기"
              aria-invalid={Boolean(errors.memo)}
              aria-describedby={errors.memo ? errorId : undefined}
            />
          </GlassSummary>
          {errors.memo && (
            <p id={errorId} role="alert" className={styles.memoError}>
              {errors.memo}
            </p>
          )}
        </>
      )}
    </CreateScreen>
  );
}
