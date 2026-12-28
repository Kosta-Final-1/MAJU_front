import { useEffect, useRef, useState } from "react";
import { chatTime } from "../../utils/chat/chatFormat.js";
import AlbumPhoto from "../album/AlbumPhoto.jsx";
import PersonaPortrait from "../image/PersonaPortrait.jsx";
import ChatIcon from "./ChatIcon.jsx";
import styles from "./ChatMessage.module.css";

// 검색어를 HTML 주입 없이 일치하는 부분만 강조한다.
function Highlight({ text, keyword }) {
  if (!keyword) return text;
  const parts = text.split(keyword);
  return parts.map((part, index) => (
    <span key={index}>{index > 0 && <mark>{keyword}</mark>}{part}</span>
  ));
}

// 길게 누르기와 키보드 버튼으로 같은 피드백 동작에 접근한다.
// isNext: 같은 사람이 이어서 보낸 말. 프로필 사진을 다시 보여주지 않고 앞말에 붙인다.
export default function ChatMessage({ message, persona, isLast, isBusy, keyword,
  isAnchor, isNext, isDimmed, onFeedback, onRegenerate, onSelect }) {
  const [candidateIndex, setCandidateIndex] = useState(0);
  const timer = useRef(null);
  const origin = useRef(null);
  const anchor = useRef(null);
  const isUser = message.senderType === "USER";
  const candidates = message.candidates ?? [];
  const [candidateCount, setCandidateCount] = useState(candidates.length);
  // 새 답장 후보가 오면 바로 그 후보를 보여준다.
  if (candidates.length !== candidateCount) {
    setCandidateCount(candidates.length);
    setCandidateIndex(candidates.length);
  }
  const candidate = candidateIndex > 0 ? candidates[candidateIndex - 1] : null;
  const text = candidate?.content ?? message.content ?? "";
  const isPhotoOnly = message.messageType === "IMAGE" && !text;
  const isLastReply = !isUser && isLast && message.sent && !keyword;
  const canFeedback = isLastReply && !isBusy;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (isAnchor) anchor.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [isAnchor]);

  const cancelPress = () => clearTimeout(timer.current);
  // 창이 손가락 밑에 열리므로, 꾹 누른 손을 뗄 때 창의 버튼이 눌리지 않게 한다.
  const openFeedback = (isTouch) => {
    cancelPress();
    if (isTouch) {
      const lift = (event) => {
        if (event.cancelable) event.preventDefault();
        document.removeEventListener("touchend", lift);
        document.removeEventListener("touchcancel", lift);
      };
      document.addEventListener("touchend", lift, { passive: false });
      document.addEventListener("touchcancel", lift);
    }
    onFeedback(message);
  };
  const handlePointerDown = (event) => {
    if (!canFeedback || isBusy || event.button !== 0) return;
    origin.current = { x: event.clientX, y: event.clientY };
    const isTouch = event.pointerType === "touch";
    timer.current = setTimeout(() => openFeedback(isTouch), 550);
  };

  return (
    <article ref={anchor} className={[styles.row, isUser && styles.outgoing, isNext && styles.next,
      isDimmed && styles.dimmed].filter(Boolean).join(" ")}
      data-anchor={isAnchor || undefined} aria-label={isUser ? "내 메시지" : `${persona.name}의 메시지`}>
      {!isUser && message.memoryTitle && (
        <div className={styles.sender}>{persona.name}<span>추억 선톡</span></div>
      )}
      <div className={styles.line}>
        {!isUser && (
          <span className={styles.avatar} aria-hidden="true">
            {!isNext && <PersonaPortrait imageId={persona.imageId} src={persona.image} name={persona.name} />}
          </span>
        )}
        <div className={`${styles.bubble} ${message.memoryTitle ? styles.memory : ""} ${isPhotoOnly ? styles.shot : ""}`}
          data-bubble
          data-hold={canFeedback || undefined}
          onPointerDown={handlePointerDown} onPointerUp={cancelPress} onPointerCancel={cancelPress}
          onPointerLeave={cancelPress} onPointerMove={(event) => {
            if (origin.current && Math.hypot(event.clientX - origin.current.x,
              event.clientY - origin.current.y) > 8) cancelPress();
          }} onContextMenu={(event) => {
            if (canFeedback) { event.preventDefault(); openFeedback(event.nativeEvent.pointerType === "touch"); }
          }}>
          {message.memoryTitle && (
            <div className={styles.memoryCard}>
              <ChatIcon name="image" size={24} /><span>{message.memoryTitle}</span>
              <small>{message.memoryTitle} · {message.memoryDate}</small>
            </div>
          )}
          {/* 추억 앨범 사진 메시지는 사진을 보여주고, 함께 보낸 말이 있으면 아래에 쓴다. */}
          {message.messageType === "IMAGE" && (
            <div className={styles.photo}><AlbumPhoto imageId={message.imageId} alt="보낸 추억 사진" /></div>
          )}
          {(message.messageType !== "IMAGE" || text) && (
            <div key={candidateIndex} className={candidates.length > 0 ? styles.swapText : styles.messageText}><Highlight text={text} keyword={keyword} /></div>
          )}
        </div>
        <time className={styles.time} dateTime={message.createdAt}>{chatTime(message.createdAt)}</time>
      </div>
      {!message.sent && <small className={styles.pending}>전송 상태 확인 중…</small>}
      {!isUser && message.sent && !keyword && (
        <div className={styles.tools}>
          {candidates.length > 0 && <>
            <button type="button" aria-label="이전 응답 후보" disabled={candidateIndex === 0 || isBusy}
              onClick={() => setCandidateIndex(candidateIndex - 1)}><ChatIcon name="back" size={13} /></button>
            <span>{candidateIndex + 1} / {candidates.length + 1}</span>
            <button type="button" aria-label="다음 응답 후보"
              disabled={candidateIndex === candidates.length || isBusy}
              onClick={() => setCandidateIndex(candidateIndex + 1)}><ChatIcon name="next" size={13} /></button>
            <button type="button" disabled={isBusy}
              onClick={() => onSelect(message.messageId, candidate?.candidateId ?? null)}>
              {candidate ? "이 답장 선택" : "원본 사용"}
            </button>
          </>}
          {isLastReply && <>
            <button type="button" disabled={isBusy} onClick={() => onRegenerate(message.messageId)}>
              <ChatIcon name="refresh" size={12} />다시 생성
            </button>
            {/* 길게 누를 수 없는 키보드 사용자에게만 나타난다. */}
            <button type="button" className={styles.keyOnly} disabled={isBusy} onClick={() => onFeedback(message)}>의견</button>
          </>}
        </div>
      )}
    </article>
  );
}
