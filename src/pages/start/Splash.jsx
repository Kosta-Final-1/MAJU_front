import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useNavigate } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import startBubbleScene from "../../components/scene/bubbleScene.js";
import Onboarding from "./Onboarding.jsx";
import styles from "./Splash.module.css";

// MAJU Splash 화면
export default function Splash() {
  const navigate = useNavigate();
  const hostRef = useRef(null);
  const sceneRef = useRef(null);
  const [isOpening, setIsOpening] = useState(false);
  const isLoggedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);

  // 화면을 누르면 거울 속으로 들어가고, 다 열리면 온보딩으로 넘어간다.
  // 로그인한 사용자는 온보딩이 마주하기 화면으로 바로 보낸다.
  useEffect(() => {
    const scene = startBubbleScene(hostRef.current, {
      onOpen: () => setIsOpening(true),
      onDone: () => navigate("/onboarding"),
    });
    sceneRef.current = scene;
    return () => scene.stop();
  }, [navigate]);

  // 장면을 그릴 수 없는 기기에서는 링크 그대로 바로 넘어간다
  const handleEnter = (event) => {
    if (sceneRef.current?.enter()) event.preventDefault();
  };

  return (
    <div className="phone">
      <div className={isOpening ? `${styles.screen} ${styles.opening}` : styles.screen}>
        {isOpening && !isLoggedIn && (
          <div className={styles.next} inert>
            <Onboarding />
          </div>
        )}
        <div ref={hostRef} className={styles.scene} aria-hidden="true"></div>
        <Link
          to="/onboarding"
          aria-label={isLoggedIn ? "마주하기로 넘어가기" : "온보딩으로 넘어가기"}
          className={styles.splashLink}
          onClick={handleEnter}
        >
          <span className={styles.wordmark}>Maju</span>
          <span className={styles.hint}>화면을 누르면 시작해요</span>
        </Link>
      </div>
    </div>
  );
}
