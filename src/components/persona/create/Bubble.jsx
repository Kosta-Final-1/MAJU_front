import { useEffect, useRef } from "react";
import startBubbleScene from "../../scene/bubbleScene.js";
import styles from "./Bubble.module.css";

const LOOK = { room: { size: 1.15, fit: 165 }, photo: { size: 1.15, fit: 145 }, avatar: { size: 1.15, fit: 170 } };

/**
 * 만들기 화면의 주황 말풍선 하나다. shape로 놓이는 자리를 고른다.
 * room: 제목 위 넓은 자리, photo: 사진 원 안, avatar: 대화 미리보기의 작은 프로필 원 안
 */
export default function Bubble({ shape = "room", isBig = false }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    // 시트가 올라와 뒤 화면이 흐려지면 그리지 않는다.
    const isResting = () => host.closest("[inert]") !== null;
    const scene = startBubbleScene(host, { single: { who: 1, look: 0.12, ...LOOK[shape], room: host, isResting } });
    return () => scene.stop();
  }, [shape]);

  return (
    <span className={`${styles[shape]} ${isBig ? styles.big : ""}`} aria-hidden="true">
      <span ref={hostRef} className={styles.host}></span>
    </span>
  );
}
