import PopupDialog from "./PopupDialog.jsx";
import styles from "./ConfirmDialog.module.css";

/**
 * 두 버튼(취소·확인)으로 묻는 가운데 팝업이다. 창 자체(배경·초점 가두기·Esc)는 PopupDialog가 맡고,
 * 여기서는 제목·설명·버튼 두 개만 정한다.
 * - isDanger: 삭제처럼 되돌릴 수 없는 일. 확인 버튼을 빨간 글자로, 위 표시를 위험 색으로 그린다.
 * - isBusy: 확인을 처리하는 동안 두 버튼과 Esc 닫기를 막는다.
 * - error: 확인이 실패했을 때 버튼 위에 보여줄 문구.
 * - children: 설명과 버튼 사이에 더 보여줄 내용.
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
  children,
}) {
  const footer = (
    <div className={styles.actions}>
      <button type="button" className={styles.cancel} onClick={onCancel} disabled={isBusy}>
        {cancelLabel}
      </button>
      <button
        type="button"
        className={isDanger ? styles.danger : styles.confirm}
        onClick={onConfirm}
        disabled={isBusy}
      >
        {isBusy ? "처리 중…" : confirmLabel}
      </button>
    </div>
  );

  return (
    <PopupDialog
      title={title}
      description={message}
      tone={isDanger ? "danger" : "normal"}
      isBusy={isBusy}
      onClose={onCancel}
      footer={footer}
    >
      {children}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </PopupDialog>
  );
}
