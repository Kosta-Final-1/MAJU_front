import { Link } from "react-router-dom";
import styles from "./Signup.module.css";

// MAJU Signup 화면
export default function Signup() {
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
          <div className={styles.headerTitle}>회원가입</div>
        </div>
        <div className={styles.content}>
          <div>
            <div className={styles.title}>MAJU에 오신 걸 환영해요.</div>
            <div className={styles.description}>계정을 만들고 첫 이야기를 시작해 보세요.</div>
          </div>
          <label className={styles.field}>
            이메일 *<input type="email" placeholder="사용할 이메일 주소" className={styles.input} />
          </label>
          <label className={styles.field}>
            비밀번호 *<input type="password" placeholder="8자 이상" className={styles.input} />
          </label>
          <label className={styles.field}>
            비밀번호 확인 *
            <input type="password" placeholder="비밀번호 다시 입력" className={styles.input} />
          </label>
          <label className={styles.consent}>
            <input type="checkbox" className={styles.checkbox} />
            [필수] 이용약관 및 개인정보 처리 안내 확인
          </label>
          <label className={styles.consent}>
            <input type="checkbox" className={styles.checkbox} />
            [필수] 대화 상대가 실제 인물이 아닌 AI임을 확인했어요
          </label>
          <div className={styles.helpText}>중복·누락·형식 오류는 해당 입력칸 아래에 안내해요.</div>
        </div>
        <div className={styles.footer}>
          <div className={styles.actions}>
            <Link to="/start" className={styles.cancelButton}>
              취소
            </Link>
            <Link to="/signup-done" className={styles.signupButton}>
              가입하기
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
