import { useEffect, useRef } from "react";
import startFriendsScene from "./friendsScene.js";
import styles from "./FriendsScene.module.css";

/** 두 말풍선 장식. 파란 말풍선이 혼자 어리둥절해하고, isJoyful이면 혼자 방방 뛰고, isPaired이면 주황 말풍선이 뛰어와 함께 튄다. */
export default function FriendsScene({ isPaired = false, isJoyful = false }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const scene = startFriendsScene(hostRef.current, { isPaired, isJoyful });
    return () => scene.stop();
  }, [isPaired, isJoyful]);

  return (
    <div className={styles.room} aria-hidden="true">
      <div ref={hostRef} className={styles.host}></div>
    </div>
  );
}
