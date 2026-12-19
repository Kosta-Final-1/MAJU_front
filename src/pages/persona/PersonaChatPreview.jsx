import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import useActivateDraft from "../../hooks/persona/useActivateDraft.js";
import useDraftPersona from "../../hooks/persona/useDraftPersona.js";
import useDraftPreview from "../../hooks/persona/useDraftPreview.js";
import { ifParticle } from "../../utils/persona/koreanParticle.js";
import { splitSpeechStyle } from "../../utils/persona/speechStyleText.js";
import { splitChips } from "../../utils/persona/splitChips.js";
import styles from "./PersonaBasicInfo.module.css";
import memoryStyles from "../../components/memory/Memory.module.css";
import talkStyles from "./PersonaChatPreview.module.css";

const CHIP_JOINER = " · ";

/** 예시 말풍선 자리다. 만드는 중·실패·결과를 나눠 그린다. */
function PreviewBubbles({ preview }) {
  if (preview.isLoading) return <StatusMessage message="예시 대화를 만드는 중이에요." />;
  if (preview.error) return <StatusMessage message={preview.error} isError />;
  if (preview.messages.length === 0) return <StatusMessage message="만들어진 예시 대화가 없어요." />;
  return (
    <ul className={talkStyles.bubbles}>
      {preview.messages.map((message, index) => (
        // 예시 글은 id가 없고 다시 생성하면 통째로 바뀌어서 순서를 key로 쓴다.
        <li key={index} className={talkStyles.bubble}>
          {message}
        </li>
      ))}
    </ul>
  );
}

/** 초안이 온 뒤 그리는 본문이다. 프로필 줄 → 안내 → 예시 말풍선과 성격·말투 태그 → 다시 생성 버튼 순서다. */
function TalkBody({ draft, preview }) {
  const relationships = splitChips(draft.relationshipDescription);
  const personalities = splitChips(draft.personalityDescription);
  const { speechStyles } = splitSpeechStyle(draft.speechStyle);
  const subText = [...relationships, ...personalities].join(CHIP_JOINER);
  const tags = [...personalities, ...speechStyles];

  return (
    <>
      <div className={talkStyles.profile}>
        {/* 사진 API가 없어서 이름 첫 글자로 대신한다. */}
        <span className={talkStyles.avatar} aria-hidden="true">
          {[...draft.name][0]}
        </span>
        <div className={talkStyles.profileText}>
          <span className={talkStyles.profileName}>{draft.name}</span>
          {subText && <span className={talkStyles.profileSub}>{subText}</span>}
        </div>
      </div>
      <p className={talkStyles.notice}>AI가 만든 예시예요. 실제 대화와 다를 수 있어요.</p>
      <section className={talkStyles.talkBox} aria-label="예시 대화">
        <p className={talkStyles.talkTitle}>
          {draft.name}
          {ifParticle(draft.name)} 이렇게 말해요
        </p>
        <PreviewBubbles preview={preview} />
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
        onClick={preview.regenerate}
        disabled={preview.isLoading}
      >
        다시 생성
      </button>
    </>
  );
}

/** 대화체 미리보기: AI 예시 대화를 보고, 마음에 들면 최종 저장한다. 예시를 못 만들어도 저장은 할 수 있다. */
export default function PersonaChatPreview() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  // null이면 아직 초안이 오지 않은 것이다.
  const [savedDraft, setSavedDraft] = useState(null);
  const draft = useDraftPersona(personaId, setSavedDraft);
  const preview = useDraftPreview(personaId);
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
          <TalkBody draft={savedDraft} preview={preview} />
          <StepFooter
            submitError={activateState.submitError}
            isSubmitting={activateState.isSubmitting}
            onBack={handleEdit}
            backLabel="설정 수정"
            nextLabel="저장하고 마주하기"
          />
        </form>
      )}
    </main>
  );
}
