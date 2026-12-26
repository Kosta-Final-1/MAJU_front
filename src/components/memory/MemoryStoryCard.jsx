import { useId } from "react";
import { memoryDateTag, memoryDateText } from "../../utils/memory/memoryDate.js";
import { MEMORY_CONTENT_MAX_LENGTH, MEMORY_TAG } from "../../utils/memory/memoryOptions.js";
import { countCharacters } from "../../utils/persona/countCharacters.js";
import styles from "./MemoryDays.module.css";

/** "그날의 이야기" 칸이다. 지금 입력한 이름·날짜·어떤 날을 위에 미리 보여주고, 아래에 이야기를 적는다. */
export default function MemoryStoryCard({ form, errorMessage, onChange }) {
  const titleId = useId();
  const errorId = useId();
  const tag = memoryDateTag(form.date);

  return (
    <section className={styles.section}>
      <h2 id={titleId} className={styles.subTitle}>
        그날의 이야기
      </h2>
      <div className={styles.story}>
        <div className={styles.storyHead}>
          <span className={styles.cardText}>
            <b>{form.title.trim() || "기억일 이름"}</b>
            <small>{[memoryDateText(form.date), ...form.categories].join(" · ")}</small>
          </span>
          <span key={tag} className={`${tag === MEMORY_TAG.EXACT ? styles.tagExact : styles.tag} ${styles.swap}`}>
            {tag}
          </span>
        </div>
        <textarea
          name="content"
          rows={4}
          value={form.content}
          onChange={onChange}
          placeholder="그날 있었던 일을 적어 주세요"
          aria-labelledby={titleId}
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
