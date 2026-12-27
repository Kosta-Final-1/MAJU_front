import { useEffect, useRef, useState } from "react";
import startBubbleScene from "../../scene/bubbleScene.js";
import styles from "./Bubble.module.css";

const LOOK = {
  room: { size: 1.15, fit: 165 },
  photo: { size: 1.15, fit: 145 },
  avatar: { size: 1.15, fit: 170 },
  day: { size: 1.15, fit: 182, lift: -12 },
};

// "그 사람의 날" 화면의 말풍선: 고깔모자, 생일 케이크, 리본
const DAY_CASTS = [
  [{ tint: [0.55, 0.74, 0.95], prop: 3 }],
  [{ tint: [0.95, 0.6, 0.58], prop: 4 }],
  [{ tint: [0.95, 0.88, 0.78], prop: 5 }],
];

/**
 * 만들기 화면의 주황 말풍선 하나다. shape로 놓이는 자리를 고른다.
 * room: 제목 위 넓은 자리, photo: 사진 원 안, avatar: 대화 미리보기의 작은 프로필 원 안
 * day: 제목 위 넓은 자리. 화면에 들어올 때마다 기념일 말풍선 셋 중 하나가 나온다.
 */
export default function Bubble({ shape = "room", isBig = false }) {
  const hostRef = useRef(null);
  const [dayCast] = useState(() => DAY_CASTS[Math.floor(Math.random() * DAY_CASTS.length)]);

  useEffect(() => {
    const host = hostRef.current;
    // 시트가 올라와 뒤 화면이 흐려지면 그리지 않는다.
    const isResting = () => host.closest("[inert]") !== null;
    const cast = shape === "day" ? dayCast : undefined;
    const scene = startBubbleScene(host, { single: { who: 1, look: 0.12, cast, ...LOOK[shape], room: host, isResting } });
    return () => scene.stop();
  }, [shape, dayCast]);

  return (
    <span className={`${styles[shape]} ${isBig ? styles.big : ""}`} aria-hidden="true">
      <span ref={hostRef} className={styles.host}></span>
    </span>
  );
}
