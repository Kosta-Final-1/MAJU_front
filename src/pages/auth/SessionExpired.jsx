import { Link } from "react-router-dom";
import styles from "./SessionExpired.module.css";

export default function SessionExpired() {
  return (
    <main className={styles.page}>
      <h1>다시 로그인해 주세요</h1>
      <p>로그인 상태가 만료되었거나 변경됐어요. 다시 로그인한 뒤 작업을 진행해 주세요.</p>
      <Link to="/login" state={{ fromApp: true }} replace className={styles.link}>로그인</Link>
    </main>
  );
}
