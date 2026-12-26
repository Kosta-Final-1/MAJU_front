import { useEffect, useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import styles from "./ChatSheet.module.css";

const CLOSE_MS = { sheet: 300, album: 300 }; // 닫히는 시간. CSS의 transition과 같다
const HIDDEN_GAP = 40; // 닫힌 시트를 화면 아래로 더 내려 둔 거리(px)

/**
 * 채팅방 안에서 열리는 창이다. 열 때 그리고, 닫히는 움직임이 끝나면 onClose를 부른다.
 * - kind="sheet": 아래에서 올라온다. 부모의 --p(올라온 정도 0~1)를 바꿔 뒤 화면도 함께 움직인다.
 * - kind="album": 입력창의 "+" 자리에서 커지며 열리고, 뒤 화면은 그대로 둔다.
 * 내용 쪽에서 닫을 때는 ref의 close()를 부른다. isLocked이면 사용자가 닫을 수 없다.
 */
export default function ChatSheet({ kind = "sheet", titleId, head, isLocked = false, onClose, ref, children }) {
  const sheetRef = useRef(null);
  const drag = useRef(null);
  const isClosing = useRef(false);
  const [opener] = useState(() => document.activeElement);
  const isAlbum = kind === "album";

  const setP = (value) => {
    if (!isAlbum) sheetRef.current?.parentElement.style.setProperty("--p", value);
  };
  const close = () => {
    if (isClosing.current) return;
    isClosing.current = true;
    delete sheetRef.current.dataset.open;
    setP(0);
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(onClose, isStill ? 0 : CLOSE_MS[kind]);
  };
  useImperativeHandle(ref, () => ({ close }));
  const requestClose = () => { if (!isLocked) close(); };
  const handleEscape = useEffectEvent(requestClose);

  // 닫힌 모양을 한 번 그린 뒤 열어야 움직임이 보인다.
  const open = useEffectEvent(() => {
    sheetRef.current.getBoundingClientRect();
    sheetRef.current.dataset.open = "";
    setP(1);
    sheetRef.current.focus({ preventScroll: true });
  });
  useLayoutEffect(() => {
    const page = sheetRef.current.parentElement;
    open();
    return () => page.style.removeProperty("--p");
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => { if (event.key === "Escape") handleEscape(); };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      opener?.focus?.({ preventScroll: true });
    };
  }, [opener]);

  // 손가락을 따라 내려가고, 많이 내리거나 빠르게 튕기면 닫힌다.
  const handlePointerDown = (event) => {
    if (isLocked || event.target.closest("button")) return;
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
    if (isAlbum) sheetRef.current.style.translate = `0 ${Math.max(0, moved)}px`;
    else setP(1 - (moved < 0 ? moved * 0.12 : moved) / (sheetRef.current.offsetHeight + HIDDEN_GAP));
  };
  const handlePointerUp = () => {
    const state = drag.current;
    if (!state) return;
    drag.current = null;
    delete sheetRef.current.dataset.dragging;
    sheetRef.current.style.translate = "";
    const isFar = state.lastY - state.startY > sheetRef.current.offsetHeight * 0.35;
    if (isFar || state.speed > 0.6) requestClose();
    else setP(1);
  };

  return (
    <>
      <div className={styles.outside} onClick={requestClose} />
      <section ref={sheetRef} className={isAlbum ? styles.album : styles.sheet} role="dialog" aria-modal="true"
        aria-labelledby={titleId} tabIndex={-1}>
        <div className={styles.grab} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}>{head}</div>
        {children}
      </section>
    </>
  );
}
