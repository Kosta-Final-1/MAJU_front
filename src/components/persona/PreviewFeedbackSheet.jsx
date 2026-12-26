import { useState } from "react";
import GlassSheet from "../common/GlassSheet.jsx";
import { Chip } from "./create/PickSheet.jsx";
import styles from "./PreviewFeedbackSheet.module.css";

const PREVIEW_FEEDBACK_REASONS = ["말투가 달라요", "기억이 틀려요", "어색해요", "너무 길어요", "기타"];
// 한 말풍선의 상세 의견 길이. 여러 말풍선 의견을 합쳐도 서버 한도(1000자)를 넘기 어렵게 짧게 둔다.
const DETAIL_MAX_LENGTH = 100;

/**
 * 예시 말풍선 하나에 의견을 남기는 아래 시트(F7b_Talk). 이유 하나는 꼭 고르고, 상세 의견은 선택이다.
 * 보내도 바로 서버로 가지 않는다. 화면에 모아 두었다가 "다시 생성"을 누를 때 함께 보낸다.
 * 다른 말풍선을 열 때는 부르는 쪽이 key를 바꿔서 처음 값(initialMark)부터 다시 시작하게 한다.
 */
export default function PreviewFeedbackSheet({ isOpen, message, initialMark, onSave, onClose }) {
  const [reason, setReason] = useState(initialMark?.reason ?? "");
  const [detail, setDetail] = useState(initialMark?.detail ?? "");

  return (
    <GlassSheet
      isOpen={isOpen}
      title="이 말에 의견 남기기"
      onClose={onClose}
      footer={
        <button
          type="button"
          className={styles.send}
          disabled={!reason}
          onClick={() => onSave({ reason, detail: detail.trim() })}
        >
          보내기
        </button>
      }
    >
      <p className={styles.quote}>“{message}”</p>
      <div className={styles.reasons} role="group" aria-label="어떤 점이 아쉬웠나요?">
        {PREVIEW_FEEDBACK_REASONS.map((item) => (
          <Chip key={item} name={item} isSelected={reason === item} onClick={() => setReason(item)} />
        ))}
      </div>
      <input
        type="text"
        className={styles.detail}
        value={detail}
        maxLength={DETAIL_MAX_LENGTH}
        onChange={(event) => setDetail(event.target.value)}
        placeholder="더 알려 주실 내용이 있나요? (선택)"
        aria-label="상세 의견 (선택)"
      />
    </GlassSheet>
  );
}
