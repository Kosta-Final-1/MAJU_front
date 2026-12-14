import { Link } from "react-router-dom";
import styles from "./Member.module.css";

const SETTINGS_GROUPS = [
  {
    title: "나의 정보",
    columns: 3,
    items: [
      { title: "프로필", icon: "▧", description: "이메일 · 비밀번호", to: "/my/profile/edit" },
      { title: "닉네임·생일", icon: "♙", description: "닉네임", to: "/my/profile/edit" },
      { title: "관심사", icon: "♡" },
    ],
  },
  {
    title: "알림",
    columns: 2,
    items: [{ title: "선톡 시간대", icon: "◷" }, { title: "알림 목록", icon: "♧" }],
  },
  { title: "나의 날", columns: 1, items: [{ title: "나의 날", icon: "▦" }] },
  {
    title: "구독·결제",
    columns: 3,
    items: [
      { title: "구독 관리", icon: "▤" },
      { title: "결제 내역", icon: "☷" },
      { title: "페르소나 선택", icon: "◎" },
    ],
  },
  {
    title: "계정",
    columns: 2,
    items: [{ title: "로그아웃", icon: "↪" }, { title: "회원 탈퇴", icon: "−" }],
  },
];

export default function SettingsMenu({ profile }) {
  return (
    <>
      <div className={styles.summary}>
        <span className={styles.avatar} aria-hidden="true">{Array.from(profile.nickname)[0]}</span>
        <div>
          <strong>{profile.nickname}</strong>
          <div className={styles.email}>{profile.email}</div>
        </div>
      </div>
      <dl className={styles.metrics}>
        {["페르소나", "내 생일", "함께한 날"].map((label) => (
          <div key={label}><dt>{label}</dt><dd aria-label="정보 없음">—</dd></div>
        ))}
      </dl>
      {SETTINGS_GROUPS.map(({ title, columns, items }) => (
        <section className={styles.group} key={title}>
          <h2>{title}</h2>
          <ul className={styles.tiles} style={{ "--columns": columns }}>
            {items.map(({ title: label, icon, description, to }) => (
              <li key={label}>
                {to ? (
                  <Link className={styles.tile} to={to}>
                    <span className={styles.tileIcon} aria-hidden="true">{icon}</span>
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </Link>
                ) : (
                  <div className={styles.tile} aria-disabled="true">
                    <span className={styles.tileIcon} aria-hidden="true">{icon}</span>
                    <strong>{label}</strong>
                    <small>준비 중</small>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
