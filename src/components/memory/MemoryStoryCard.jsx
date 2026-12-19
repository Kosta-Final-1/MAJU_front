import { useId } from "react";
import { memoryDateTag, memoryDateText } from "../../utils/memory/memoryDate.js";
import { MEMORY_CONTENT_MAX_LENGTH, MEMORY_TAG } from "../../utils/memory/memoryOptions.js";
import { countCharacters } from "../../utils/persona/countCharacters.js";
import styles from "./Memory.module.css";

/** "그날의 이야기" 카드다. 지금 입력한 이름·날짜·어떤 날을 미리 보여주고, 아래에 이야기를 적는다. */
export default function MemoryStoryCard({ form, errorMessage, onChange }) {
  const contentId = useId();
  const errorId = useId();
  const tag = memoryDateTag(form.date);
  const isExact = tag === MEMORY_TAG.EXACT;

  return (
    <section className={styles.story} aria-label="그날의 이야기">
      <h3 className={styles.sectionTitle}>그날의 이야기</h3>
      <div className={isExact ? styles.cardExact : styles.card}>
        <div className={styles.cardTop}>
          <span className={isExact ? styles.tagExact : styles.tag}>{tag}</span>
          <span className={styles.cardTitle}>{form.title.trim() || "기억일 이름"}</span>
        </div>
        <div className={styles.cardMeta}>
          <span>{memoryDateText(form.date)}</span>
          <span className={styles.kinds}>{form.categories.join(" · ")}</span>
        </div>
        <label htmlFor={contentId} className={styles.srOnly}>
          그날의 이야기
        </label>
        <textarea
          id={contentId}
          name="content"
          className={styles.storyText}
          rows={3}
          value={form.content}
          onChange={onChange}
          placeholder="그날 있었던 일을 적어 주세요"
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? errorId : undefined}
        />
        <p className={styles.count}>
          {countCharacters(form.content.trim())} / {MEMORY_CONTENT_MAX_LENGTH}
        </p>
      </div>
      {errorMessage && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
    </section>
  );
}
