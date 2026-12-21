import { useEffect, useRef, useState } from "react";
import { chatTime } from "../../utils/chat/chatFormat.js";
import AlbumPhoto from "../album/AlbumPhoto.jsx";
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
export default function ChatMessage({ message, persona, isLast, isBusy, keyword,
  isAnchor, onFeedback, onRegenerate, onSelect }) {
  const [candidateIndex, setCandidateIndex] = useState(0);
  const timer = useRef(null);
  const origin = useRef(null);
  const anchor = useRef(null);
  const isUser = message.senderType === "USER";
  const candidates = message.candidates ?? [];
  const candidate = candidateIndex > 0 ? candidates[candidateIndex - 1] : null;
  const text = candidate?.content ?? message.content ?? "";
  const canFeedback = !isUser && isLast && message.sent && !keyword && !isBusy;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (isAnchor) anchor.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [isAnchor]);

  const cancelPress = () => clearTimeout(timer.current);
  const handlePointerDown = (event) => {
    if (!canFeedback || isBusy || event.button !== 0) return;
    origin.current = { x: event.clientX, y: event.clientY };
    timer.current = setTimeout(() => onFeedback(message), 550);
  };

  return (
    <article ref={anchor} className={`${styles.row} ${isUser ? styles.outgoing : ""}`}
      data-anchor={isAnchor || undefined} aria-label={isUser ? "내 메시지" : `${persona.name}의 메시지`}>
      {!isUser && message.memoryTitle && (
        <div className={styles.sender}>{persona.name}<span>추억 선톡</span></div>
      )}
      <div className={styles.line}>
        {!isUser && message.memoryTitle && (
          <span className={styles.avatar}><img src={persona.image} alt="" /></span>
        )}
        <div className={`${styles.bubble} ${message.memoryTitle ? styles.memory : ""}`}
          onPointerDown={handlePointerDown} onPointerUp={cancelPress} onPointerCancel={cancelPress}
          onPointerLeave={cancelPress} onPointerMove={(event) => {
            if (origin.current && Math.hypot(event.clientX - origin.current.x,
              event.clientY - origin.current.y) > 8) cancelPress();
          }} onContextMenu={(event) => {
            if (canFeedback) { event.preventDefault(); onFeedback(message); }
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
            <div className={styles.messageText}><Highlight text={text} keyword={keyword} /></div>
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
          {canFeedback && <>
            <button type="button" disabled={isBusy} onClick={() => onRegenerate(message.messageId)}>
              <ChatIcon name="refresh" size={12} />다시 생성
            </button>
            <button type="button" disabled={isBusy} onClick={() => onFeedback(message)}>의견</button>
          </>}
        </div>
      )}
    </article>
  );
}
