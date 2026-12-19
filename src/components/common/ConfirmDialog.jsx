import { useEffect, useId } from "react";
import styles from "./ConfirmDialog.module.css";

/**
 * 화면 가운데에 뜨는 확인 팝업이다. 두 버튼(취소·확인)과 제목·설명을 받는다.
 * - isDanger: 확인 버튼을 빨간 글자로 그린다(삭제처럼 되돌릴 수 없는 일).
 * - isBusy: 확인을 처리하는 동안 두 버튼을 막는다.
 * - error: 확인이 실패했을 때 버튼 위에 보여줄 문구.
 * Esc 키나 바깥(어두운 곳)을 누르면 onCancel을 부른다.
 */
export default function ConfirmDialog({
  title,
  message,
  cancelLabel = "취소",
  confirmLabel = "확인",
  onCancel,
  onConfirm,
  isDanger = false,
  isBusy = false,
  error = "",
}) {
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isBusy) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBusy, onCancel]);

  return (
    <div className={styles.overlay}>
      <button
        type="button"
        className={styles.backdrop}
        aria-label="닫기"
        onClick={onCancel}
        disabled={isBusy}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={message ? messageId : undefined}
        className={styles.dialog}
      >
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {message && (
          <p id={messageId} className={styles.message}>
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onCancel} disabled={isBusy}>
            {cancelLabel}
          </button>
          {/* 처음 열렸을 때 키보드로 바로 고를 수 있게 확인 버튼에 초점을 둔다. */}
          <button
            type="button"
            autoFocus
            className={isDanger ? styles.danger : styles.confirm}
            onClick={onConfirm}
            disabled={isBusy}
          >
            {isBusy ? "처리 중…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
