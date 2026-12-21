import { useId } from "react";
import { countCharacters } from "../../utils/persona/countCharacters.js";
import { SPEECH_MEMO_MAX_LENGTH } from "../../utils/persona/validateSpeechStyle.js";
import PersonaSummaryCard from "./PersonaSummaryCard.jsx";
import styles from "./PersonaSummaryCard.module.css";

/**
 * 말투 화면 아래의 "그 사람 미리보기" 카드다. 1단계에서 저장한 이름·관계·호칭·성격과 지금 고른 말투를 함께 보여준다.
 * 카드 맨 아래에 그 사람 이야기를 적는 메모 칸이 있다.
 */
export default function SpeechPreviewCard({ draft, speechStyles, memo, memoError, onMemoChange }) {
  const memoId = useId();
  const errorId = useId();

  return (
    <section className={styles.section} aria-label="그 사람 미리보기">
      <h3 className={styles.title}>그 사람 미리보기</h3>
      <PersonaSummaryCard draft={draft} speechStyles={speechStyles}>
        <label htmlFor={memoId} className={styles.srOnly}>
          더 알려주고 싶은 그 사람 이야기
        </label>
        <textarea
          id={memoId}
          className={styles.memo}
          rows={3}
          value={memo}
          onChange={onMemoChange}
          placeholder={'더 알려주고 싶은 그 사람 이야기 (예: "밥은 먹었어?"를 자주 말해요)'}
          aria-invalid={Boolean(memoError)}
          aria-describedby={memoError ? errorId : undefined}
        />
        <p className={styles.count}>
          {countCharacters(memo.trim())} / {SPEECH_MEMO_MAX_LENGTH}
        </p>
        {memoError && (
          <p id={errorId} role="alert" className={styles.error}>
            {memoError}
          </p>
        )}
      </PersonaSummaryCard>
    </section>
  );
}
