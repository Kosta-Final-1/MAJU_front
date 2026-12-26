import { useEffect, useRef } from "react";
import styles from "./PhoneAlerts.module.css";

const ALERTS = [
  { className: "first", badge: "선톡", badgeClass: "greeting", text: "비 오는 밤이네. 우산은 챙겼어?" },
  { className: "second", badge: "기념일", badgeClass: "anniversary", text: "오늘 우리 처음 만난 지 100일이야." },
];

/** 휴대폰 화면이 켜지며 페르소나의 알림이 차례로 도착하는 장식이다. */
export default function PhoneAlerts() {
  const stageRef = useRef(null);
  const phoneRef = useRef(null);

  // 남는 높이와 너비에 맞춰 휴대폰 크기를 정한다
  useEffect(() => {
    const stage = stageRef.current;
    const phone = phoneRef.current;
    const fit = () => {
      const scale = Math.min(1.08, stage.clientHeight / 400, (stage.clientWidth - 30) / 318);
      phone.style.setProperty("--scale", Math.max(0.8, scale));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    fit();
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true">
      <div className={styles.glow}></div>
      <div ref={phoneRef} className={styles.phone}>
        <div className={styles.tilt}>
          <div className={styles.nudge}>
            <div className={styles.body}>
              <div className={styles.glass}>
                <div className={styles.statusBar}>
                  <span>9:41</span>
                  <i className={styles.camera}></i>
                  <svg width="34" height="11" viewBox="0 0 34 11" fill="currentColor">
                    <rect x="0" y="6" width="2.6" height="5" rx=".8" />
                    <rect x="4" y="4" width="2.6" height="7" rx=".8" />
                    <rect x="8" y="2" width="2.6" height="9" rx=".8" />
                    <rect x="16.5" y="1.5" width="15" height="8.5" rx="2.6" fill="none" stroke="currentColor" />
                    <rect x="18.2" y="3.2" width="10" height="5.1" rx="1.3" />
                  </svg>
                </div>
                <div className={styles.date}>10월 17일 토요일</div>
                <div className={styles.clock}>9:41</div>
                <div className={styles.dark}></div>
              </div>
            </div>
            {ALERTS.map(({ className, badge, badgeClass, text }) => (
              <div key={badge} className={`${styles.alert} ${styles[className]}`}>
                <img src="/img/onboard_a.png" alt="" className={styles.avatar} />
                <div className={styles.alertText}>
                  <span className={styles.alertTitle}>
                    레이
                    <span className={`${styles.badge} ${styles[badgeClass]}`}>{badge}</span>
                    <span className={styles.alertTime}>지금</span>
                  </span>
                  <span className={styles.alertMessage}>{text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
