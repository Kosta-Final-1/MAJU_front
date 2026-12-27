import { Link } from "react-router-dom";
import styles from "./LoginRequired.module.css";

export default function LoginRequired({ returnTo }) {
  return (
    <main className={`phone ${styles.page}`}>
      <h1>로그인이 필요한 서비스예요</h1>
      <p>로그인하고 MAJU의 서비스를 이용해 주세요.</p>
      <div className={styles.actions}>
        <Link to="/login" state={{ fromApp: true, returnTo }} replace className={styles.primary}>
          로그인하기
        </Link>
        <Link to="/start" replace className={styles.secondary}>돌아가기</Link>
      </div>
    </main>
  );
}
