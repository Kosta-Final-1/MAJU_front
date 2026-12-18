import { useEffect, useRef, useState } from "react";
import styles from "./FeedbackSheet.module.css";

const REASONS = ["말투가 달라요.", "기억이 틀려요.", "어색해요.", "너무 길어요."];

// 네이티브 dialog로 초점을 가두고 Escape·닫기를 지원하는 피드백 바텀 시트다.
export default function FeedbackSheet({ message, isSubmitting, error, onClose, onSubmit }) {
  const dialogRef = useRef(null);
  const [reason, setReason] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [detail, setDetail] = useState("");
  const feedback = [reason, isCustom ? detail.trim() : ""].filter(Boolean).join(" ");

  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => { dialog.close(); previousFocus?.focus(); };
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!feedback || feedback.length > 1000 || isSubmitting) return;
    onSubmit(feedback);
  };

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="feedback-title"
      onCancel={(event) => { event.preventDefault(); if (!isSubmitting) onClose(); }}>
      <div className={styles.handle} aria-hidden="true" />
      <form onSubmit={handleSubmit}>
        <h2 id="feedback-title">이 말에 의견 남기기</h2>
        <blockquote>“{message.content}”</blockquote>
        <fieldset disabled={isSubmitting}>
          <legend className={styles.srOnly}>어떤 점을 바꾸고 싶나요?</legend>
          <div className={styles.options}>
            {REASONS.map((item) => (
              <button key={item} type="button" aria-pressed={reason === item}
                onClick={() => setReason(reason === item ? "" : item)}>{item}</button>
            ))}
            <button type="button" aria-pressed={isCustom} onClick={() => setIsCustom(!isCustom)}>
              + 직접 입력
            </button>
          </div>
          {isCustom && (
            <label className={styles.detail}>더 알려 주세요
              <textarea value={detail} onChange={(event) => setDetail(event.target.value)}
                maxLength={1000} placeholder="어떤 답장을 바라는지 알려 주세요." rows={3} />
            </label>
          )}
        </fieldset>
        {feedback.length > 1000 && <p role="alert">의견을 1000자 이내로 줄여 주세요.</p>}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}>
          <button type="button" disabled={isSubmitting} onClick={onClose}>닫기</button>
          <button type="submit" disabled={isSubmitting || !feedback || feedback.length > 1000}>
            {isSubmitting ? "보내는 중…" : "보내기"}
          </button>
        </div>
        <p className={styles.note}>보내면 수정한 답장 후보가 만들어져요.<br />마음에 드는 답장을 직접 골라 주세요.</p>
      </form>
    </dialog>
  );
}
