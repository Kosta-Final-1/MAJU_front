import { summaryDateText, summaryTag } from "../../utils/memory/memoryDate.js";
import { MEMORY_TAG } from "../../utils/memory/memoryOptions.js";
import styles from "./MemoryDays.module.css";

/**
 * 기억일 목록의 카드 하나다. 정확한 날짜인 기억일은 살구색 이름표, 대략적인 날은 옅은 이름표를 단다.
 * onOpen을 넘기면 카드 전체가 버튼이 되어, 누르면 그날의 이야기를 연다. order는 차례로 떠오르는 순서다.
 */
export default function MemoryCard({ memory, onOpen, order = 0 }) {
  const tag = summaryTag(memory);
  const detail = [summaryDateText(memory), ...(memory.categories ?? [])].join(" · ");
  const body = (
    <>
      <span className={styles.cardText}>
        <b>{memory.title}</b>
        <small>{detail}</small>
      </span>
      <span className={tag === MEMORY_TAG.EXACT ? styles.tagExact : styles.tag}>{tag}</span>
    </>
  );

  return (
    <li style={{ "--i": order }}>
      {onOpen ? (
        <button
          type="button"
          className={styles.card}
          onClick={() => onOpen(memory)}
          aria-label={`${memory.title} 그날의 이야기 보기`}
        >
          {body}
        </button>
      ) : (
        <div className={styles.card}>{body}</div>
      )}
    </li>
  );
}
