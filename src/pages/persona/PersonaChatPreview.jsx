import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { slideToPage } from "../../components/common/pageSlide.js";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import PreviewFeedbackSheet from "../../components/persona/PreviewFeedbackSheet.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import Bubble from "../../components/persona/create/Bubble.jsx";
import { SubmitError } from "../../components/persona/create/CreateFooter.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import useActivateDraft from "../../hooks/persona/useActivateDraft.js";
import useDraftPersona from "../../hooks/persona/useDraftPersona.js";
import useDraftPreview from "../../hooks/persona/useDraftPreview.js";
import { buildPreviewFeedback } from "../../utils/persona/buildPreviewFeedback.js";
import { splitSpeechStyle } from "../../utils/persona/speechStyleText.js";
import { splitChips } from "../../utils/persona/splitChips.js";
import PersonaPortrait from "../../components/image/PersonaPortrait.jsx";
import styles from "./PersonaChatPreview.module.css";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";

// 페르소나 한도를 넘었을 때 실패 문구 끝에 붙이는 링크
const SUBSCRIPTION_LINK = { to: SUBSCRIPTION_PATH, label: "구독 관리로" };

const CHIP_JOINER = " · ";
const MAX_RELATIONSHIPS = 2; // 이름 옆에 적는 관계 개수
// 말풍선을 이만큼 누르고 있으면 의견 시트를 연다.
const LONG_PRESS_MS = 500;
const TOAST_MS = 2200;

/**
 * 예시 말풍선 자리다. 만드는 중·실패·결과를 나눠 그린다.
 * 말풍선을 길게 누르면(키보드는 Enter·Space) onOpen(순서)으로 의견 시트를 연다. 의견을 남긴 말풍선 아래에는 이유를 적는다.
 */
function PreviewBubbles({ preview, marks, onOpen }) {
  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  if (preview.isLoading) return <StatusMessage message="예시 대화를 만드는 중이에요." />;
  if (preview.error) return <StatusMessage message={preview.error} isError />;
  if (preview.messages.length === 0) return <StatusMessage message="만들어진 예시 대화가 없어요." />;

  const cancelPress = () => clearTimeout(timerRef.current);
  const startPress = (index) => {
    cancelPress();
    timerRef.current = setTimeout(() => onOpen(index), LONG_PRESS_MS);
  };

  return (
    <ul className={styles.bubbles}>
      {preview.messages.map((message, index) => (
        // 예시 글은 id가 없고 다시 생성하면 통째로 바뀌어서 순서를 key로 쓴다.
        <li key={index} style={{ "--order": index }}>
          <button
            type="button"
            className={styles.bubble}
            aria-label={`${message} (길게 눌러 의견 남기기)`}
            onPointerDown={() => startPress(index)}
            onPointerUp={cancelPress}
            onPointerLeave={cancelPress}
            onPointerCancel={cancelPress}
            onContextMenu={(event) => event.preventDefault()}
            // 마우스·터치 클릭은 detail이 1 이상이다. 키보드로 누른 경우(0)만 바로 연다.
            onClick={(event) => {
              if (event.detail === 0) onOpen(index);
            }}
          >
            {message}
            {marks[index] && <span className={styles.markedReason}>의견: {marks[index].reason}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** 그 사람 이름 옆에 적는 관계다. 3개부터는 "가족 · 반려동물 외 1"로 줄인다. */
function relationshipText(names) {
  const shown = names.slice(0, MAX_RELATIONSHIPS).join(CHIP_JOINER);
  const hidden = names.length - MAX_RELATIONSHIPS;
  return hidden > 0 ? `${shown} 외 ${hidden}` : shown;
}

/** 담은 성격·말투 한 줄이다. 고르지 않았으면 그렇다고 알려준다. */
function TagRow({ label, names }) {
  return (
    <>
      <dt>{label}</dt>
      <dd className={names.length > 0 ? undefined : styles.empty}>{names.join(", ") || "아직 고르지 않았어요"}</dd>
    </>
  );
}

/** 초안이 온 뒤 그리는 본문이다. 예시 대화와 성격·말투를 한 상자에 담고, 아래에 다시 생성 버튼을 둔다. */
function TalkBody({ draft, preview, marks, onOpen, onRegenerate }) {
  const relationships = splitChips(draft.relationshipDescription);
  const personalities = splitChips(draft.personalityDescription);
  const { speechStyles } = splitSpeechStyle(draft.speechStyle);
  const hasMarks = Object.keys(marks).length > 0;

  return (
    <>
      <section className={styles.chat} aria-label="예시 대화">
        <div className={styles.person}>
          <span className={styles.avatar} aria-hidden="true">
            {draft.imageId != null ? <PersonaPortrait imageId={draft.imageId} name="" /> : <Bubble shape="avatar" />}
          </span>
          <p className={styles.name}>
            <b>{draft.name}</b> <span>{relationshipText(relationships)}</span>
          </p>
        </div>
        <div className={styles.talk}>
          <PreviewBubbles preview={preview} marks={marks} onOpen={onOpen} />
        </div>
        <dl className={styles.tags}>
          <TagRow label="성격" names={personalities} />
          <TagRow label="말투" names={speechStyles} />
        </dl>
      </section>
      <button type="button" className={styles.regenButton} onClick={onRegenerate} disabled={preview.isLoading}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7" />
        </svg>
        {hasMarks ? "의견 반영해서 다시 생성" : "다시 생성"}
      </button>
    </>
  );
}

/**
 * 대화체 미리보기(F7b_Talk): AI 예시 대화를 보고, 마음에 들면 최종 저장한다. 예시를 못 만들어도 저장은 할 수 있다.
 * 말풍선을 길게 눌러 의견을 남기면, "의견 반영해서 다시 생성"이 의견을 모아 preview API의 feedback으로 보낸다.
 */
export default function PersonaChatPreview() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  // null이면 아직 초안이 오지 않은 것이다.
  const [savedDraft, setSavedDraft] = useState(null);
  const draft = useDraftPersona(personaId, setSavedDraft);
  // 의견을 담아 다시 만들면 서버가 초안의 성격·말투를 고친다. 아래 태그도 바뀌도록 초안을 다시 불러온다.
  const preview = useDraftPreview(personaId, draft.retry);
  // 말풍선 순서별로 남긴 의견 { [순서]: { reason, detail } }. 다시 생성하면 말풍선이 바뀌어서 비운다.
  const [marks, setMarks] = useState({});
  // 의견 시트를 연 말풍선 순서와 지금까지 연 횟수. 시트가 내려가는 동안에도 내용이 남도록 열림 여부와 따로 둔다.
  const [feedback, setFeedback] = useState({ index: -1, openCount: 0 });
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const openFeedback = (index) => {
    setFeedback(({ openCount }) => ({ index, openCount: openCount + 1 }));
    setIsFeedbackOpen(true);
  };
  const closeFeedback = () => setIsFeedbackOpen(false);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);
  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const handleSaveMark = (mark) => {
    setMarks((current) => ({ ...current, [feedback.index]: mark }));
    closeFeedback();
    setToast("의견을 남겼어요. '다시 생성'을 누르면 반영돼요");
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), TOAST_MS);
  };
  const handleRegenerate = () => {
    const opinions = buildPreviewFeedback(preview.messages ?? [], marks);
    setMarks({});
    preview.regenerate(opinions);
  };
  const activateState = useActivateDraft(personaId);
  const draftUrl = `/personas/drafts/${personaId}`;
  const handleBack = () => slideToPage(() => navigate(`${draftUrl}/step/5`, { replace: true }), true);
  const handleEdit = () => slideToPage(() => navigate(`${draftUrl}/step/1`, { replace: true }), true);

  const markCount = Object.keys(marks).length;
  // 의견 시트에 보여줄 말. 다시 생성하면 말풍선이 없어져서 시트도 함께 없앤다.
  const message = preview.messages?.[feedback.index];

  return (
    <CreateScreen
      title="대화체 미리보기"
      onBack={handleBack}
      isSheetOpen={isFeedbackOpen}
      footer={
        savedDraft &&
        !draft.loadError && (
          <>
            <SubmitError
              message={activateState.submitError}
              errorLink={activateState.isLimitReached ? SUBSCRIPTION_LINK : null}
            />
            <button
              type="button"
              className={styles.saveButton}
              onClick={activateState.submit}
              disabled={activateState.isSubmitting}
            >
              {activateState.isSubmitting ? "저장 중…" : "저장하고 마주하기"}
            </button>
            <button type="button" className={styles.editButton} onClick={handleEdit} disabled={activateState.isSubmitting}>
              설정 수정하기
            </button>
          </>
        )
      }
      overlay={
        <>
          {message !== undefined && (
            <PreviewFeedbackSheet
              key={feedback.openCount}
              isOpen={isFeedbackOpen}
              message={message}
              initialMark={marks[feedback.index]}
              onSave={handleSaveMark}
              onClose={closeFeedback}
            />
          )}
          {toast && (
            <p role="status" className={styles.toast}>
              {toast}
            </p>
          )}
        </>
      }
    >
      <div className={styles.copy}>
        <h1>이런 말투로 이야기해요</h1>
        <p>
          {markCount > 0
            ? `의견 ${markCount}개를 남겼어요. 다시 생성하면 반영돼요.`
            : "AI가 만든 예시예요. 길게 누르면 의견을 남길 수 있어요."}
        </p>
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
        <TalkBody
          draft={savedDraft}
          preview={preview}
          marks={marks}
          onOpen={openFeedback}
          onRegenerate={handleRegenerate}
        />
      )}
    </CreateScreen>
  );
}
