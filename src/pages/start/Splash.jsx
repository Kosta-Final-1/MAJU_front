import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Splash.module.css";

// MAJU Splash 화면
export default function Splash() {
  const navigate = useNavigate();

  // 실제 앱처럼 2초 뒤 온보딩으로 자동으로 넘어가요
  useEffect(() => {
    const timer = setTimeout(() => navigate("/onboarding"), 2000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="phone">
      <Link to="/onboarding" aria-label="온보딩으로 넘어가기" className={styles.splashLink}>
        <div className={styles.glow}></div>
        <img
          className={`${styles.logo} ${styles.rise}`}
          src="/img/logo_white.svg"
          alt="MAJU 엠블럼"
        />
        <div className={`${styles.wordmark} ${styles.rise}`}>Maju</div>
        <div className={`${styles.subtitle} ${styles.rise}`}>마주하다</div>
        {/*<div className={styles.hint}>화면을 누르면 넘어가요 · 실제 앱은 1~2초 뒤 자동</div>*/}
      </Link>
    </div>
  );
}
