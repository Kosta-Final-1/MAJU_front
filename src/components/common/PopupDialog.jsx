import { useEffect, useId, useRef } from "react";
import styles from "./PopupDialog.module.css";

const FOCUSABLE_SELECTOR =
  "button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)";

// 클릭 위치가 dialog 상자 바깥(배경)인지 확인한다.
const isOutside = (event) => {
  const bounds = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom
  );
};

// 화면 안에 맞춘 네이티브 dialog. 초점 가두기·복귀·Escape를 한곳에서 관리한다.
export default function PopupDialog({
  title,
  description,
  variant = "center",
  tone = "normal",
  isBusy = false,
  dismissOnBackdrop = false,
  onClose,
  children,
  footer,
  previewLabel,
  look = "night",
}) {
  const dialogRef = useRef(null);
  const backdropPress = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    dialog.showModal();
    const initialFocus =
      dialog.querySelector("[autofocus]") ?? dialog.querySelector(FOCUSABLE_SELECTOR);
    initialFocus?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  const handleCancel = (event) => {
    event.preventDefault();
    if (!isBusy) onClose();
  };

  // 크롬은 Escape가 반복되면 취소를 막지 못하고 dialog를 닫는다.
  // 처리 중이면 다시 열고, 아니면 부모 상태도 닫힘으로 맞춘다.
  const handleNativeClose = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if (isBusy) {
      dialog.showModal();
      return;
    }
    onClose();
  };

  const handlePointerDown = (event) => {
    backdropPress.current = event.target === event.currentTarget;
  };

  // 배경을 눌렀다 뗀 경우에만 닫는다. 안쪽에서 끌어 바깥에서 뗀 경우는 무시한다.
  const handleClick = (event) => {
    const isBackdropClick = backdropPress.current && event.target === event.currentTarget;
    if (dismissOnBackdrop && !isBusy && isBackdropClick && isOutside(event)) onClose();
    backdropPress.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.dialog} ${styles[variant]} ${styles[look] ?? ""}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-busy={isBusy}
      onCancel={handleCancel}
      onClose={handleNativeClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      {variant === "sheet" && <div className={styles.handle} aria-hidden="true" />}
      <div className={styles.content}>
        {previewLabel && <p className={styles.preview}>{previewLabel}</p>}
        {variant === "center" && (
          <span className={`${styles.symbol} ${styles[tone] ?? ""}`} aria-hidden="true">
            {tone === "success" ? "✓" : "!"}
          </span>
        )}
        <h2 id={titleId} className={variant === "fullscreen" ? styles.srOnly : ""}>
          {title}
        </h2>
        {description && (
          <p id={descriptionId} className={styles.description}>
            {description}
          </p>
        )}
        {children}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </dialog>
  );
}
