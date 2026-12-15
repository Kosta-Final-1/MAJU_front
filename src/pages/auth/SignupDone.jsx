import { Link, Navigate, useLocation } from "react-router-dom";
import styles from "./SignupDone.module.css";

const focusConfirmation = (link) => link?.focus();

const handleDialogKeyDown = (event) => {
  // 확인 링크는 이 대화상자의 유일한 포커스 대상입니다.
  if (event.key === "Tab") event.preventDefault();
};

// MAJU SignupDone 화면
export default function SignupDone() {
  const { state } = useLocation();
  if (!state?.signupCompleted) return <Navigate to="/signup/terms" replace />;

  return (
    <div className="phone">
      <div className={styles.screen}>
        <div className={styles.header} inert>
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
        <div className={styles.content} inert>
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
          <label className={styles.field}>
            닉네임 *
            <input placeholder="4~15자" className={styles.input} />
          </label>
          <label className={styles.consent}>
            <input type="checkbox" className={styles.checkbox} />
            [필수] 이용약관 및 개인정보 처리 안내 확인
          </label>
          <label className={styles.consent}>
            <input type="checkbox" className={styles.checkbox} />
            [필수] 대화 상대가 실제 인물이 아닌 AI임을 확인했어요
          </label>
        </div>
        <div className={styles.footer} inert>
          <div className={styles.actions}>
            <Link to="/start" className={styles.cancelButton}>
              취소
            </Link>
            <Link to="/login" state={{ fromApp: true }} className={styles.signupButton}>
              가입하기
            </Link>
          </div>
        </div>
        <div className={styles.overlay}>
          <div
            role="dialog"
            aria-label="회원가입 완료"
            aria-modal="true"
            className={styles.dialog}
            onKeyDown={handleDialogKeyDown}
          >
            <img src="/img/logo_color.svg" alt="MAJU" className={styles.dialogLogo} />
            <div className={styles.dialogTitle}>가입이 완료됐어요</div>
            <div className={styles.dialogDescription}>
              이제 로그인하고
              <br />
              마주하는 시간을 시작해 볼까요?
            </div>
            <Link
              to="/login"
              state={{ fromApp: true }}
              replace
              ref={focusConfirmation}
              className={styles.confirmButton}
            >
              확인
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
