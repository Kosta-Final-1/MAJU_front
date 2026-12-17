import { Link } from "react-router-dom";
import BirthdayDisplay from "./BirthdayDisplay.jsx";
import styles from "./ProfileDetails.module.css";

export default function ProfileDetails({ profile }) {
  return (
    <div className={styles.details}>
      <dl className={styles.fields}>
        <div className={styles.field}>
          <dt>닉네임</dt>
          <dd className={styles.value}>{profile.nickname}</dd>
        </div>
        <div className={styles.field}>
          <dt>이메일</dt>
          <dd className={styles.value}>{profile.email}</dd>
        </div>
        <div className={styles.field}>
          <dt>내 생일</dt>
          <dd className={styles.value}>
            <BirthdayDisplay birthday={profile.birthday} />
          </dd>
        </div>
      </dl>
      <Link to="/my/profile/edit" className={styles.editLink}>
        회원정보 수정
      </Link>
    </div>
  );
}
