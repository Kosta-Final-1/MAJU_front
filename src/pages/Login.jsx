import { Link } from "react-router-dom";
import styles from "./Login.module.css";

// MAJU Login 화면
export default function Login() {
  return (
    <div className="phone">
      <div className={styles.screen}>
        <div className={styles.header}>
          <Link to="/start" aria-label="뒤로" className={styles.backLink}>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2A364F"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6"></path>
            </svg>
          </Link>
          <div className={styles.headerTitle}>로그인</div>
        </div>

        <div className={styles.content}>
          <div>
            <div className={styles.title}>다시, 마주하는 시간.</div>
            <div className={styles.description}>기억과 이야기가 이어지는 곳, MAJU</div>
          </div>
          <label className={styles.field}>
            이메일
            <input type="email" placeholder="name@example.com" className={styles.input} />
          </label>
          <label className={styles.field}>
            비밀번호
            <input type="password" placeholder="비밀번호 입력" className={styles.input} />
          </label>
          <div className={styles.options}>
            <label className={styles.rememberOption}>
              <input type="checkbox" className={styles.checkbox} />
              로그인 상태 유지
            </label>
            <Link to="/login" className={styles.recoveryLink}>
              비밀번호 찾기
            </Link>
          </div>
          <div className={styles.helpBox}>
            로그인 후 가는 곳 · 기존 회원: 마주하기 / 첫 회원: 환영 안내 → ③ 나의 정보 / 페르소나
            0명: E01
          </div>
          <a href="#" title="다음 화면(앱 메인)은 이 묶음에 없어요" className={styles.previewLink}>
            첫 회원 흐름 보기 →
          </a>
        </div>
        <div className={styles.footer}>
          <a href="#" title="다음 화면(앱 메인)은 이 묶음에 없어요" className={styles.loginButton}>
            로그인
          </a>
          <div className={styles.signupPrompt}>
            처음이세요?{" "}
            <Link to="/signup" className={styles.signupLink}>
              회원가입
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
