import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef } from "react";
import styles from "./GlassSheet.module.css";

const CLOSE_MS = 500; // 시트가 다 내려가는 시간. CSS의 transition과 같다
const HIDDEN_GAP = 40; // 닫힌 시트를 화면 아래로 더 내려 둔 거리(px)

/**
 * 아래에서 올라오는 유리 시트다. GlassSheet.module.css의 root 안에 항상 넣어 두고 isOpen으로 여닫는다.
 * 부모의 --p(올라온 정도 0~1)를 바꿔서 시트와 뒤 화면이 함께 움직인다.
 * - isSticky: 실수로 닫히면 안 될 때. 바깥을 누르거나 끌어내려도 닫히지 않고 X로만 닫는다.
 * - onBack: 넘기면 X 대신 뒤로가기 화살표를 보여준다. 시트 안에서 한 단계 들어갔을 때 쓴다.
 * - onClosed: 다 내려간 뒤에 부른다. 내려가는 동안 내용이 바뀌면 안 될 때 쓴다.
 */
export default function GlassSheet({ isOpen, title, isSticky = false, onClose, onBack, onClosed, footer, children }) {
  const sheetRef = useRef(null);
  const closeRef = useRef(null);
  const drag = useRef(null);
  const titleId = useId();
  const setP = (value) => sheetRef.current.parentElement.style.setProperty("--p", value);
  const handleClosed = useEffectEvent(() => onClosed?.());
  const handleEscape = useEffectEvent(onClose);

  // 열리면 초점을 시트로 옮기고, 닫히면 열기 전에 누른 곳으로 되돌린다.
  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    const screen = sheetRef.current.parentElement;
    const opener = document.activeElement;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") handleEscape();
    };
    screen.style.setProperty("--p", 1);
    closeRef.current.focus({ preventScroll: true });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      screen.style.setProperty("--p", 0);
      opener?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  const wasOpen = useRef(false);
  useEffect(() => {
    if (isOpen) {
      wasOpen.current = true;
      return undefined;
    }
    if (!wasOpen.current) return undefined;
    wasOpen.current = false;
    const timer = setTimeout(handleClosed, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // 손가락을 따라 내려가고, 많이 내리거나 빠르게 튕기면 닫힌다.
  const handlePointerDown = (event) => {
    if (event.target.closest("button")) return;
    drag.current = { startY: event.clientY, lastY: event.clientY, lastTime: event.timeStamp, speed: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    sheetRef.current.dataset.dragging = "";
  };
  const handlePointerMove = (event) => {
    const state = drag.current;
    if (!state) return;
    state.speed = (event.clientY - state.lastY) / Math.max(1, event.timeStamp - state.lastTime);
    state.lastY = event.clientY;
    state.lastTime = event.timeStamp;
    const moved = event.clientY - state.startY;
    const isHeavy = isSticky || moved < 0; // 닫을 수 없는 쪽으로는 조금만 따라간다
    setP(1 - (isHeavy ? moved * 0.12 : moved) / (sheetRef.current.offsetHeight + HIDDEN_GAP));
  };
  const handlePointerUp = () => {
    const state = drag.current;
    if (!state) return;
    drag.current = null;
    delete sheetRef.current.dataset.dragging;
    const isFar = state.lastY - state.startY > sheetRef.current.offsetHeight * 0.35;
    if (!isSticky && (isFar || state.speed > 0.6)) onClose();
    else setP(1);
  };

  return (
    <>
      {isOpen && <div className={styles.outside} onClick={isSticky ? undefined : onClose}></div>}
      <div
        ref={sheetRef}
        className={isOpen ? styles.openSheet : styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div
          className={styles.grab}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className={styles.head}>
            <button ref={closeRef} type="button" className={styles.closeButton} aria-label={onBack ? "뒤로가기" : "닫기"}
              onClick={onBack ?? onClose}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#eef3ff" strokeWidth="2.4"
                strokeLinecap="round" aria-hidden="true">
                <path d={onBack ? "M15 5l-7 7 7 7" : "M5 5l14 14M19 5L5 19"} />
              </svg>
            </button>
            <h2 id={titleId}>{title}</h2>
          </div>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </>
  );
}
