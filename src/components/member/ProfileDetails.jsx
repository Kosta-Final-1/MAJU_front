import { Link } from "react-router-dom";
import BirthdayDisplay from "./BirthdayDisplay.jsx";
import styles from "./ProfileDetails.module.css";

export default function ProfileDetails({ profile }) {
  return (
    <section className={styles.details} aria-labelledby="profile-title">
      <h2 id="profile-title">내 정보를 바꿔요.</h2>
      <div className={styles.photo}>
        <div className={styles.avatar} role="img" aria-label="등록된 프로필 사진 없음">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            aria-hidden="true">
            <path d="M3 7h4l2-3h6l2 3h4v13H3z" strokeLinejoin="round" />
            <circle cx="12" cy="13" r="4" />
          </svg>
        </div>
        <button type="button" className={styles.photoButton} disabled>사진 등록</button>
      </div>
      <dl className={styles.fields}>
        <div className={styles.field}>
          <dt>이메일</dt>
          <dd>{profile.email}</dd>
        </div>
        <div className={styles.field}>
          <dt>비밀번호</dt>
          <dd>
            <Link
              to="/my/profile/edit"
              state={{ changePassword: true }}
              className={styles.passwordButton}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
                aria-hidden="true">
                <rect x="5" y="10" width="14" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 1 1 8 0v3" />
              </svg>
              비밀번호 변경
              <span aria-hidden="true">›</span>
            </Link>
            <small>설정한 비밀번호는 화면에 표시되지 않아요.</small>
          </dd>
        </div>
        <div className={styles.field}>
          <dt>닉네임</dt>
          <dd className={styles.value}>{profile.nickname}</dd>
        </div>
        <div className={styles.field}>
          <dt>내 생일</dt>
          <dd className={styles.birthday}>
            <span><BirthdayDisplay birthday={profile.birthday} /></span>
          </dd>
        </div>
      </dl>
      <div className={styles.actions}>
        <Link to="/my">취소</Link>
        <Link to="/my/profile/edit" className={styles.editLink}>회원정보 수정</Link>
      </div>
    </section>
  );
}
