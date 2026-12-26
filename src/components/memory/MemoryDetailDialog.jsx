import PopupDialog from "../common/PopupDialog.jsx";
import StatusMessage from "../persona/StatusMessage.jsx";
import useMemoryDetail from "../../hooks/memory/useMemoryDetail.js";
import { summaryDateText } from "../../utils/memory/memoryDate.js";
import styles from "./MemoryDays.module.css";

/**
 * "그날의 이야기" 팝업이다. 목록 카드(summary)로 제목·날짜를 먼저 그리고, 이야기는 상세 조회로 받아 채운다.
 * 아래 버튼은 닫기 · 삭제 · 수정이다. 삭제 확인은 부르는 쪽이 띄운다.
 */
export default function MemoryDetailDialog({ summary, onClose, onDelete, onEdit }) {
  const { memory, loadError, retry } = useMemoryDetail(summary.memoryId);

  const renderMemo = () => {
    if (loadError || !memory) {
      return (
        <div className={styles.memoStatus}>
          {loadError ? (
            <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
          ) : (
            <StatusMessage message="이야기를 불러오는 중이에요." />
          )}
        </div>
      );
    }
    if (!memory.content) return <p className={`${styles.memo} ${styles.memoEmpty}`}>적어 둔 이야기가 없어요.</p>;
    return <p className={styles.memo}>{memory.content}</p>;
  };

  return (
    <PopupDialog
      title={summary.title}
      dismissOnBackdrop
      onClose={onClose}
      footer={
        <div className={styles.detailActions}>
          <button type="button" onClick={onClose}>
            닫기
          </button>
          <button type="button" className={styles.delete} onClick={() => onDelete(summary)}>
            삭제
          </button>
          {/* 수정 화면은 상세 값으로 폼을 채우므로 상세가 온 뒤에 누를 수 있다. */}
          <button type="button" className={styles.edit} onClick={() => onEdit(summary)} disabled={!memory}>
            수정
          </button>
        </div>
      }
    >
      <p className={styles.facts}>
        <span className={styles.factDate}>{summaryDateText(summary)}</span>
        {(summary.categories ?? []).map((name) => (
          <span key={name} className={styles.categoryChip}>
            {name}
          </span>
        ))}
      </p>
      {renderMemo()}
    </PopupDialog>
  );
}
