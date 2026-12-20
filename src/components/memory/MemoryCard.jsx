import { summaryDateText, summaryTag } from "../../utils/memory/memoryDate.js";
import { MEMORY_TAG } from "../../utils/memory/memoryOptions.js";
import styles from "./Memory.module.css";

/**
 * 기억일 목록의 카드 하나다. 정확한 날짜인 기억일은 연보라, 대략적인 날은 흰 카드로 그린다.
 * onOpen을 넘기면 카드 전체가 버튼이 되어, 누르면 그날의 이야기를 연다.
 */
export default function MemoryCard({ memory, onOpen }) {
  const tag = summaryTag(memory);
  const isExact = tag === MEMORY_TAG.EXACT;
  const categories = [...(memory.categories ?? [])];
  const body = (
    <>
      <span className={styles.cardTop}>
        <span className={isExact ? styles.tagExact : styles.tag}>{tag}</span>
        <span className={styles.cardTitle}>{memory.title}</span>
      </span>
      <span className={styles.cardMeta}>
        <span>{summaryDateText(memory)}</span>
        {categories.length > 0 && <span className={styles.kinds}>{categories.join(" · ")}</span>}
      </span>
    </>
  );

  return (
    <li>
      {onOpen ? (
        <button
          type="button"
          className={`${isExact ? styles.cardExact : styles.card} ${styles.cardButton}`}
          onClick={() => onOpen(memory)}
          aria-label={`${memory.title} 그날의 이야기 보기`}
        >
          {body}
        </button>
      ) : (
        <div className={isExact ? styles.cardExact : styles.card}>{body}</div>
      )}
    </li>
  );
}
