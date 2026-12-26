import StatusMessage from "../persona/StatusMessage.jsx";
import MemoryCard from "./MemoryCard.jsx";
import styles from "./MemoryDays.module.css";

/**
 * 기억일 목록 자리다. 불러오는 중·실패·비었을 때·목록을 나눠 그린다.
 * label은 안내 문구에 넣을 이름("나의 날"), groups는 [{ title, memories }]로 묶어 보여줄 때 쓴다.
 */
export default function MemoryList({ memoryState, label, emptyText, groupBy = (memories) => [{ memories }], onOpen }) {
  const { memories, hasError, retry } = memoryState;
  if (hasError || !memories) {
    return (
      <div className={styles.notice}>
        {hasError ? (
          <StatusMessage message={`${label}을 불러오지 못했어요.`} isError actionLabel="다시 시도" onAction={retry} />
        ) : (
          <StatusMessage message={`${label}을 불러오는 중이에요.`} />
        )}
      </div>
    );
  }
  if (memories.length === 0) return <p className={styles.empty}>{emptyText}</p>;
  return groupBy(memories)
    .filter((group) => group.memories.length > 0)
    .map((group) => (
      <section key={group.title ?? label} className={group.title && styles.section}>
        {group.title && <h2 className={styles.subTitle}>{group.title}</h2>}
        <ul className={styles.list}>
          {group.memories.map((memory, index) => (
            <MemoryCard key={memory.memoryId} memory={memory} onOpen={onOpen} order={index} />
          ))}
        </ul>
      </section>
    ));
}
