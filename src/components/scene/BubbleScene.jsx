import { useEffect, useRef } from "react";
import startBubbleScene from "./bubbleScene.js";
import styles from "./BubbleScene.module.css";

/**
 * 말풍선 하나가 정면을 보는 장식이다. 화면에서 남는 세로 자리를 차지하고, 그 크기에 맞춰 그린다.
 * 입력칸에 글을 쓰는 동안에는 흐려진다. 부모는 position: relative인 세로 flex여야 한다.
 */
export default function BubbleScene({ who = 1, look = 0, cast, size = 1, fit = 190 }) {
  const roomRef = useRef(null);
  const hostRef = useRef(null);

  useEffect(() => {
    const room = roomRef.current;
    const isResting = () => room.parentElement.querySelector("input:not([type=checkbox]):focus") !== null;
    const scene = startBubbleScene(hostRef.current, { single: { who, look, cast, size, fit, room, isResting } });
    return () => scene.stop();
  }, [who, look, cast, size, fit]);

  return (
    <div ref={roomRef} className={styles.room} aria-hidden="true">
      <div ref={hostRef} className={styles.host}></div>
    </div>
  );
}
