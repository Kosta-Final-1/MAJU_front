import { useEffect, useRef, useState } from "react";
import { startUniverse } from "../scene/universeScene.js";
import paneStyles from "../scene/GlassPane.module.css";
import SlideLink from "../common/SlideLink.jsx";
import styles from "./PersonaUniverse.module.css";

const STEP_DEG = 72; // 다섯 칸 사이의 각도
const FIRST_DEG = 10;
const HOLD_DELAY = 220;
const DOUBLE_TAP = 320;
const TAP_LIMIT = 350;
const MAX_COVER = 4000; // 반투명 창이 우주 화면을 기다리는 가장 긴 시간

const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// 행성 둘레의 이름표 자리. 844 높이 시안의 값이고, CSS에서 화면 높이에 맞춰 늘린다.
function getLabelStyle(index) {
  const angle = ((FIRST_DEG + STEP_DEG * index - 90) * Math.PI) / 180;
  return { "--x": Math.cos(angle), "--y": Math.sin(angle), "--turn": `${angle}rad`, "--order": index };
}

// 위에서부터 시계 방향으로 놓인 다섯 칸의 이름표가 어느 쪽으로 뻗는지
const LABEL_SIDES = [styles.topSide, styles.rightSide, "", styles.leftLabel, `${styles.leftLabel} ${styles.leftSide}`];

function PersonIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

/**
 * 마주하기의 3D 우주. 행성 화면에서 누르면 우주인에게 다가가고, 걸어서 마주할 사람을 고른다.
 * - slots: 다섯 칸 { key, kind(persona·create·locked), name, label, text, action, image, imageId }
 * - onAction: 아래 버튼, onSettings: 톱니를 눌렀을 때. 고른 칸을 넘겨준다.
 * - isArriving: 완성 화면에서 반투명 창에 덮인 채 넘어왔는지
 * 3D를 열 수 없는 기기에서는 같은 일을 하는 목록을 보여준다.
 */
export default function PersonaUniverse({ slots, isBusy, error, onAction, onSettings, isArriving }) {
  const hostRef = useRef(null);
  const infoRef = useRef(null);
  const universeRef = useRef(null);
  const touch = useRef({ drag: null, moved: 0, timer: 0, isHolding: false, lastTap: null, openedAt: 0, walked: 0 });
  const hasGreeted = useRef(false);
  const [status, setStatus] = useState("loading"); // loading · ready · failed
  const [isClose, setIsClose] = useState(false);
  const [hasReturned, setHasReturned] = useState(false);
  const [index, setIndex] = useState(0);
  const [isStanding, setIsStanding] = useState(false);
  const [isHintDone, setIsHintDone] = useState(false);
  const [isCoverOver, setIsCoverOver] = useState(false);
  const [firstSlots] = useState(slots);

  useEffect(() => {
    const controller = new AbortController();
    const gesture = touch.current;
    const handleFrame = (scene, seconds, info) => {
      if (scene !== 6 || !info || !infoRef.current) return;
      infoRef.current.style.opacity = info.near.toFixed(2);
      setIndex(info.idx);
      setIsStanding(info.near > 0.55 && !info.moving);
      if (gesture.walked > 300) setIsHintDone(true);
    };
    startUniverse(hostRef.current, {
      slots: firstSlots.map((slot, position) => ({ ...slot, deg: FIRST_DEG + STEP_DEG * position })),
      onFrame: handleFrame,
      signal: controller.signal,
    }).then((universe) => {
      if (!universe) return;
      universeRef.current = universe;
      if (!isCalm()) universe.spinOnce();
      setStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("failed");
    });
    return () => {
      controller.abort();
      clearTimeout(gesture.timer);
      universeRef.current?.stop();
      universeRef.current = null;
    };
  }, [firstSlots]);

  useEffect(() => {
    const timer = setTimeout(() => setIsCoverOver(true), MAX_COVER);
    return () => clearTimeout(timer);
  }, []);

  const cover = isArriving && (
    <div className={status !== "loading" || isCoverOver ? paneStyles.vanish : paneStyles.cover} />
  );

  if (status === "failed") {
    return (
      <div className={styles.fallback}>
        <ul>
          {slots.map((slot) => (
            <li key={slot.key}>
              <span><strong>{slot.name}</strong><small>{slot.text}</small></span>
              {slot.kind === "persona" && (
                <button type="button" className={styles.fallbackGear} aria-label={`${slot.name} 설정`}
                  onClick={() => onSettings(slot)}>
                  <GearIcon />
                </button>
              )}
              <button type="button" className={styles.fallbackAction} disabled={isBusy}
                aria-label={`${slot.name} ${slot.action}`} onClick={() => onAction(slot)}>
                {slot.action}
              </button>
            </li>
          ))}
        </ul>
        {error && <p role="alert">{error}</p>}
        <SlideLink to="/my/settings" className={styles.myButton}><PersonIcon />마이페이지</SlideLink>
        {cover}
      </div>
    );
  }

  const selected = slots[index];
  const isPersona = selected.kind === "persona";

  // 이름을 눌렀으면(data-position) 다가가면서 그 칸 앞까지 걸어간다.
  const approach = (event) => {
    const { position } = event.currentTarget.dataset;
    touch.current.openedAt = Date.now();
    touch.current.walked = 0;
    setIsHintDone(false);
    const isWalking = position !== undefined;
    universeRef.current.approach({ isGreeting: !isWalking && !hasGreeted.current, isCalm: isCalm() });
    if (isWalking) universeRef.current.goTo(Number(position), isCalm());
    hasGreeted.current = true;
    setIsClose(true);
  };
  const leave = () => {
    universeRef.current.leave(isCalm());
    setHasReturned(true);
    setIsStanding(false);
    setIsClose(false);
  };
  const walk = (distance) => {
    touch.current.walked += Math.abs(distance);
    universeRef.current?.walk(distance);
  };

  // 이전·다음 자리 버튼은 옆 칸 앞까지 걸어간다.
  const step = (event) => {
    const next = (index + Number(event.currentTarget.dataset.step) + slots.length) % slots.length;
    universeRef.current.goTo(next, isCalm());
  };

  // 밀면 걷고, 누르고 있으면 계속 걷고, 두 번 누르면 달리고, 한 번 누르면 멈춘다.
  const handlePointerDown = (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest("a, button")) return;
    const gesture = touch.current;
    const box = event.currentTarget.getBoundingClientRect();
    const direction = event.clientX < box.left + box.width / 2 ? -1 : 1;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.drag = { x: event.clientX, y: event.clientY, at: Date.now(), direction };
    gesture.moved = 0;
    gesture.isHolding = false;
    clearTimeout(gesture.timer);
    gesture.timer = setTimeout(() => {
      gesture.isHolding = true;
      gesture.walked += 400;
      universeRef.current?.hold(direction);
    }, HOLD_DELAY);
  };
  const handlePointerMove = (event) => {
    const gesture = touch.current;
    if (!gesture.drag) return;
    const dx = event.clientX - gesture.drag.x;
    const dy = event.clientY - gesture.drag.y;
    gesture.drag.x = event.clientX;
    gesture.drag.y = event.clientY;
    gesture.moved += Math.abs(dx) + Math.abs(dy);
    if (gesture.moved <= 8) return;
    clearTimeout(gesture.timer);
    if (gesture.isHolding) {
      gesture.isHolding = false;
      universeRef.current?.hold(0);
    }
    walk(dx * 3);
  };
  const handlePointerEnd = () => {
    const gesture = touch.current;
    const { drag } = gesture;
    const universe = universeRef.current;
    gesture.drag = null;
    clearTimeout(gesture.timer);
    if (!drag || !universe) return;
    if (gesture.isHolding) {
      gesture.isHolding = false;
      universe.hold(0);
      return;
    }
    const now = Date.now();
    if (gesture.moved > 8 || now - drag.at > TAP_LIMIT || now - gesture.openedAt < 1200) return;
    if (universe.isRunning()) {
      universe.halt();
      gesture.lastTap = null;
    } else if (gesture.lastTap && now - gesture.lastTap.at < DOUBLE_TAP && gesture.lastTap.direction === drag.direction) {
      gesture.lastTap = null;
      gesture.walked += 400;
      universe.run(drag.direction);
    } else {
      gesture.lastTap = { at: now, direction: drag.direction };
    }
  };

  return (
    <div className={styles.space}>
      <div ref={hostRef} className={`${styles.canvas} ${status === "ready" ? styles.shown : ""}`} aria-hidden="true" />
      {status === "loading" && !(isArriving && !isCoverOver) && (
        <p role="status" className={styles.loading}>우주를 불러오는 중…</p>
      )}

      {status === "ready" && !isClose && (
        <>
          <ul className={`${styles.labels} ${hasReturned ? styles.returned : ""}`}>
            {slots.map((slot, position) => (
              <li key={slot.key} style={getLabelStyle(position)}
                className={`${LABEL_SIDES[position]} ${slot.kind === "persona" ? "" : styles.hiddenLabel}`}>
                <i className={styles.line} aria-hidden="true" />
                {slot.kind === "persona" ? (
                  <button type="button" className={styles.label} aria-label={`${slot.name} 앞으로 가기`}
                    data-position={position} onClick={approach}>
                    <b>{slot.name}</b>{slot.label && <small>{slot.label}</small>}
                  </button>
                ) : (
                  <span className={styles.label}>
                    <b>{slot.name}</b>
                  </span>
                )}
              </li>
            ))}
          </ul>
          <button type="button" className={`${styles.approach} ${hasReturned ? styles.returned : ""}`} onClick={approach}>
            <span>탭해서 다가가기 ›</span>
          </button>
        </>
      )}

      {isClose && (
        <div className={styles.walk} role="region" aria-label="마주할 사람 고르기"
          onPointerDown={handlePointerDown} onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd} onPointerCancel={handlePointerEnd}
          onWheel={(event) => walk(Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY)}>
          <button type="button" className={styles.backButton} onClick={leave}>별자리로</button>
          {/* 화면 낭독기와 키보드로도 고를 수 있게 둔다. 키보드로 이동하면 보인다. */}
          <div className={styles.stepButtons}>
            <button type="button" className={styles.fallbackAction} disabled={!isStanding} data-step={-1} onClick={step}>이전 자리</button>
            <button type="button" className={styles.fallbackAction} disabled={!isStanding} data-step={1} onClick={step}>다음 자리</button>
          </div>
          <div className={styles.bottom}>
            <div ref={infoRef} className={styles.info}>
              <div className={styles.nameRow}>
                <h2 aria-live="polite">{selected.name}</h2>
                {isPersona && (
                  <button type="button" className={styles.gear} disabled={!isStanding}
                    aria-label={`${selected.name} 설정`} onClick={() => onSettings(selected)}>
                    <GearIcon />
                  </button>
                )}
              </div>
              <p>{selected.text}</p>
            </div>
            <button type="button" className={`${styles.action} ${isStanding ? "" : styles.hidden}`}
              disabled={!isStanding || isBusy} aria-label={isPersona ? `${selected.name} ${selected.action}` : undefined}
              onClick={() => onAction(selected)}>
              {isBusy ? "들어가는 중…" : selected.action}
            </button>
            {error
              ? <p role="alert" className={styles.error}>{error}</p>
              : <p className={`${styles.hint} ${isHintDone ? styles.hidden : ""}`}>
                좌우로 밀거나 누르고 있으면 걷고, 두 번 탭하면 달려요<br />한 번 탭하면 멈춰요
              </p>}
          </div>
        </div>
      )}
      <SlideLink to="/my/settings" className={styles.myButton}><PersonIcon />마이페이지</SlideLink>
      {cover}
    </div>
  );
}
