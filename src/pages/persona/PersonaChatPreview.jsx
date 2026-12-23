import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import PreviewFeedbackSheet from "../../components/persona/PreviewFeedbackSheet.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import useActivateDraft from "../../hooks/persona/useActivateDraft.js";
import useDraftPersona from "../../hooks/persona/useDraftPersona.js";
import useDraftPreview from "../../hooks/persona/useDraftPreview.js";
import { buildPreviewFeedback } from "../../utils/persona/buildPreviewFeedback.js";
import { ifParticle } from "../../utils/persona/koreanParticle.js";
import { splitSpeechStyle } from "../../utils/persona/speechStyleText.js";
import { splitChips } from "../../utils/persona/splitChips.js";
import PersonaPortrait from "../../components/image/PersonaPortrait.jsx";
import styles from "./PersonaBasicInfo.module.css";
import memoryStyles from "../../components/memory/Memory.module.css";
import talkStyles from "./PersonaChatPreview.module.css";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";

// 페르소나 한도를 넘었을 때 실패 문구 끝에 붙이는 링크
const SUBSCRIPTION_LINK = { to: SUBSCRIPTION_PATH, label: "구독 관리로" };

const CHIP_JOINER = " · ";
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
    <ul className={talkStyles.bubbles}>
      {preview.messages.map((message, index) => (
        // 예시 글은 id가 없고 다시 생성하면 통째로 바뀌어서 순서를 key로 쓴다.
        <li key={index}>
          <button
            type="button"
            className={talkStyles.bubble}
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
            {marks[index] && <span className={talkStyles.markedReason}>의견: {marks[index].reason}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** 초안이 온 뒤 그리는 본문이다. 프로필 줄 → 안내 → 예시 말풍선과 성격·말투 태그 → 다시 생성 버튼 순서다. */
function TalkBody({ draft, preview, marks, onOpen, onRegenerate }) {
  const relationships = splitChips(draft.relationshipDescription);
  const personalities = splitChips(draft.personalityDescription);
  const { speechStyles } = splitSpeechStyle(draft.speechStyle);
  const subText = [...relationships, ...personalities].join(CHIP_JOINER);
  const tags = [...personalities, ...speechStyles];
  const markCount = Object.keys(marks).length;

  return (
    <>
      <div className={talkStyles.profile}>
        <span className={talkStyles.avatar} aria-hidden="true">
          <PersonaPortrait imageId={draft.imageId} name={draft.name} />
        </span>
        <div className={talkStyles.profileText}>
          <span className={talkStyles.profileName}>{draft.name}</span>
          {subText && <span className={talkStyles.profileSub}>{subText}</span>}
        </div>
      </div>
      <p className={talkStyles.notice}>
        AI가 만든 예시예요. 실제 대화와 다를 수 있어요.
        <br />
        {markCount > 0
          ? `의견 ${markCount}개를 남겼어요. 다시 생성하면 반영돼요.`
          : `${draft.name}의 말풍선을 길게 누르면 의견을 남길 수 있어요.`}
      </p>
      <section className={talkStyles.talkBox} aria-label="예시 대화">
        <p className={talkStyles.talkTitle}>
          {draft.name}
          {ifParticle(draft.name)} 이렇게 말해요
        </p>
        <PreviewBubbles preview={preview} marks={marks} onOpen={onOpen} />
        {tags.length > 0 && (
          <ul className={talkStyles.tags}>
            {tags.map((tag) => (
              <li key={tag} className={talkStyles.tag}>
                {tag}
              </li>
            ))}
          </ul>
        )}
      </section>
      <button
        type="button"
        className={talkStyles.regenButton}
        onClick={onRegenerate}
        disabled={preview.isLoading}
      >
        {markCount > 0 ? "의견 반영해서 다시 생성" : "다시 생성"}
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
  // 의견 시트를 연 말풍선 순서. 닫혀 있으면 -1.
  const [openIndex, setOpenIndex] = useState(-1);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);
  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const handleSaveMark = (mark) => {
    setMarks((current) => ({ ...current, [openIndex]: mark }));
    setOpenIndex(-1);
    setToast("의견을 남겼어요. '다시 생성'을 누르면 반영돼요");
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), TOAST_MS);
  };
  const handleRegenerate = () => {
    const feedback = buildPreviewFeedback(preview.messages ?? [], marks);
    setMarks({});
    setOpenIndex(-1);
    preview.regenerate(feedback);
  };
  const activateState = useActivateDraft(personaId);
  const draftUrl = `/personas/drafts/${personaId}`;
  const handleBack = () => navigate(`${draftUrl}/step/5`, { replace: true });
  const handleEdit = () => navigate(`${draftUrl}/step/1`, { replace: true });
  const handleSubmit = (event) => {
    event.preventDefault();
    activateState.submit();
  };

  return (
    <main className={styles.page}>
      <header className={memoryStyles.topBar}>
        <button type="button" className={memoryStyles.backButton} aria-label="뒤로가기" onClick={handleBack}>
          ‹
        </button>
        <h1 className={memoryStyles.topTitle}>대화체 미리보기</h1>
      </header>
      <p className={talkStyles.subText}>그 사람 · 저장하기 전 확인</p>
      <h2 className={styles.heading}>이런 말투로 이야기해요.</h2>
      {draft.loadError ? (
        <DraftLoadError draft={draft} />
      ) : !savedDraft ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        <form className={styles.form} onSubmit={handleSubmit}>
          <TalkBody
            draft={savedDraft}
            preview={preview}
            marks={marks}
            onOpen={setOpenIndex}
            onRegenerate={handleRegenerate}
          />
          <StepFooter
            submitError={activateState.submitError}
            errorLink={activateState.isLimitReached ? SUBSCRIPTION_LINK : null}
            isSubmitting={activateState.isSubmitting}
            onBack={handleEdit}
            backLabel="설정 수정"
            nextLabel="저장하고 마주하기"
          />
        </form>
      )}
      {openIndex >= 0 && preview.messages?.[openIndex] !== undefined && (
        <PreviewFeedbackSheet
          message={preview.messages[openIndex]}
          initialMark={marks[openIndex]}
          onSave={handleSaveMark}
          onClose={() => setOpenIndex(-1)}
        />
      )}
      {toast && (
        <p role="status" className={talkStyles.toast}>
          {toast}
        </p>
      )}
    </main>
  );
}
