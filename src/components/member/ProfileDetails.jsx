import styles from "./ProfileDetails.module.css";

export default function ProfileDetails({ profile }) {
  return (
    <dl className={styles.details}>
      <dt>이메일</dt>
      <dd>{profile.email}</dd>
      <dt>닉네임</dt>
      <dd>{profile.nickname}</dd>
      <dt>생일</dt>
      <dd>미 등록</dd>
    </dl>
  );
}
