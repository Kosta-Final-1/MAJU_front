import { useRef, useState } from "react";
import ChatSheet from "./ChatSheet.jsx";
import styles from "./FeedbackSheet.module.css";

const REASONS = ["말투가 달라요.", "기억이 틀려요.", "어색해요.", "너무 길어요."];

// 마지막 답장에 의견을 남기는 창이다. onSubmit이 true를 돌려주면 내려간다.
export default function FeedbackSheet({ isSubmitting, error, onClose, onSubmit }) {
  const [reason, setReason] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [detail, setDetail] = useState("");
  const detailRef = useRef(null);
  const sheetRef = useRef(null);
  const feedback = [reason, isCustom ? detail.trim() : ""].filter(Boolean).join(" ");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!feedback || feedback.length > 1000 || isSubmitting) return;
    if (await onSubmit(feedback)) sheetRef.current?.close();
  };
  const handleCustom = () => {
    setIsCustom(!isCustom);
    // 입력칸이 다 펼쳐진 뒤에 초점을 옮긴다.
    if (!isCustom) setTimeout(() => detailRef.current?.focus({ preventScroll: true }), 330);
  };

  return (
    <ChatSheet ref={sheetRef} titleId="feedback-title" isLocked={isSubmitting} onClose={onClose}
      head={<h2 id="feedback-title">이 말에 의견 남기기</h2>}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.body}>
          <fieldset className={styles.box} disabled={isSubmitting} aria-labelledby="feedback-ask">
            <p id="feedback-ask" className={styles.ask}>어떤 점을 바꾸고 싶나요?</p>
            <div className={styles.options}>
              {REASONS.map((item) => (
                <button key={item} type="button" aria-pressed={reason === item}
                  onClick={() => setReason(reason === item ? "" : item)}>{item}</button>
              ))}
              <button type="button" aria-pressed={isCustom} onClick={handleCustom}>+ 직접 입력</button>
            </div>
            <div className={isCustom ? styles.openFold : styles.fold}>
              <div>
                <textarea ref={detailRef} value={detail} onChange={(event) => setDetail(event.target.value)}
                  maxLength={1000} rows={3} aria-label="더 알려 주세요"
                  placeholder="어떤 답장을 바라는지 알려 주세요." />
              </div>
            </div>
          </fieldset>
          {feedback.length > 1000 && <p className={styles.error} role="alert">의견을 1000자 이내로 줄여 주세요.</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}
        </div>
        <div className={styles.foot}>
          <div className={styles.actions}>
            <button type="button" disabled={isSubmitting} onClick={() => sheetRef.current.close()}>취소</button>
            <button type="submit" disabled={isSubmitting || !feedback || feedback.length > 1000}>
              {isSubmitting ? "보내는 중…" : "보내기"}
            </button>
          </div>
          <p className={styles.note}>보내면 새 답장 후보가 나오고, 직접 고를 수 있어요.</p>
        </div>
      </form>
    </ChatSheet>
  );
}
