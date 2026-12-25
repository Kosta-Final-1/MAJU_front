import { useEffect, useRef } from "react";
import startFriendsScene from "./friendsScene.js";
import styles from "./FriendsScene.module.css";

/** 환영 화면 장식. 파란 말풍선이 혼자 어리둥절해하고, isPaired이면 주황 말풍선이 뛰어와 함께 튄다. */
export default function FriendsScene({ isPaired }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const scene = startFriendsScene(hostRef.current, isPaired);
    return () => scene.stop();
  }, [isPaired]);

  return (
    <div className={styles.room} aria-hidden="true">
      <div ref={hostRef} className={styles.host}></div>
    </div>
  );
}
