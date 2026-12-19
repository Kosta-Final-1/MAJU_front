import { useEffect, useId } from "react";
import StatusMessage from "../persona/StatusMessage.jsx";
import useMemoryDetail from "../../hooks/memory/useMemoryDetail.js";
import { summaryDateText, summaryTag } from "../../utils/memory/memoryDate.js";
import { MEMORY_TAG } from "../../utils/memory/memoryOptions.js";
import styles from "./Memory.module.css";

/**
 * "그날의 이야기" 팝업이다. 목록 카드(summary)로 제목·날짜를 먼저 그리고, 이야기는 상세 조회로 받아 채운다.
 * 아래 버튼은 닫기 · 삭제 · 수정이다. 삭제 확인은 부르는 쪽이 띄운다.
 */
export default function MemoryDetailDialog({ summary, onClose, onDelete, onEdit }) {
  const titleId = useId();
  const { memory, loadError, retry } = useMemoryDetail(summary.memoryId);
  const tag = summaryTag(summary);
  const isExact = tag === MEMORY_TAG.EXACT;
  const categories = [...(summary.categories ?? [])];

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const renderMemo = () => {
    if (loadError) {
      return <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />;
    }
    if (!memory) return <StatusMessage message="이야기를 불러오는 중이에요." />;
    if (!memory.content) return <p className={`${styles.detailMemo} ${styles.detailEmpty}`}>적어 둔 이야기가 없어요.</p>;
    return <p className={styles.detailMemo}>{memory.content}</p>;
  };

  return (
    <div className={styles.detailOverlay}>
      <button type="button" className={styles.detailBackdrop} aria-label="닫기" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={styles.detailDialog}>
        <h2 id={titleId} className={styles.sectionTitle}>
          그날의 이야기
        </h2>
        <div className={isExact ? styles.cardExact : styles.card}>
          <div className={styles.cardTop}>
            <span className={isExact ? styles.tagExact : styles.tag}>{tag}</span>
            <span className={styles.cardTitle}>{summary.title}</span>
          </div>
          <div className={styles.cardMeta}>
            <span>{summaryDateText(summary)}</span>
            {categories.length > 0 && <span className={styles.kinds}>{categories.join(" · ")}</span>}
          </div>
          {renderMemo()}
        </div>
        <div className={styles.detailActions}>
          <button type="button" className={styles.detailButton} onClick={onClose}>
            닫기
          </button>
          <button type="button" className={styles.detailDelete} onClick={() => onDelete(summary)}>
            삭제
          </button>
          {/* 수정 화면은 상세 값으로 폼을 채우므로 상세가 온 뒤에 누를 수 있다. */}
          <button
            type="button"
            className={styles.detailEdit}
            onClick={() => onEdit(summary)}
            disabled={!memory}
          >
            수정
          </button>
        </div>
      </div>
    </div>
  );
}
