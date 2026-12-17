import { Link } from "react-router-dom";
import BirthdayDisplay from "../../components/member/BirthdayDisplay.jsx";
import { formatDaysTogether } from "../../utils/member/formatDaysTogether.js";
import styles from "./Member.module.css";

const DEFAULT_PERSONA_LIMIT = 3;

const SETTINGS_GROUPS = [
  {
    title: "나의 정보",
    columns: 2,
    items: [
      { title: "프로필", icon: "▧", description: "닉네임 · 생일", to: "/my/profile" },
      { title: "관심사", icon: "♡", description: "관심사 · 선톡 시간대", to: "/my/interests" },
    ],
  },
  { title: "나의 날", columns: 1, items: [{ title: "나의 날", icon: "▦" }] },
  { title: "계정", compact: true, items: [{ title: "로그아웃" }, { title: "회원 탈퇴" }] },
  {
    title: "추후 개발 예정",
    columns: 2,
    items: [
      { title: "알림 목록", icon: "♧" },
      { title: "구독 관리", icon: "▤" },
      { title: "결제 내역", icon: "☷" },
      { title: "페르소나 선택", icon: "◎" },
    ],
  },
];

export default function SettingsMenu({ profile }) {
  console.log(profile);
  return (
    <>
      <div className={styles.summary}>
        <span className={styles.avatar} aria-hidden="true">
          {Array.from(profile.nickname)[0]}
        </span>
        <div>
          <strong>{profile.nickname}</strong>
          <div className={styles.email}>{profile.email}</div>
        </div>
      </div>
      <dl className={styles.metrics}>
        <div>
          <dt>페르소나</dt>
          <dd>{profile.personaCount ?? 0}/{DEFAULT_PERSONA_LIMIT}</dd>
        </div>
        <div>
          <dt>내 생일</dt>
          <dd>
            <BirthdayDisplay birthday={profile.birthday} />
          </dd>
        </div>
        <div>
          <dt>함께한 날</dt>
          <dd>{formatDaysTogether(profile.createdAt)}</dd>
        </div>
      </dl>
      {SETTINGS_GROUPS.map(({ title, columns, items, compact }) => (
        <section className={styles.group} key={title}>
          <h2>{title}</h2>
          <ul
            className={compact ? styles.accountItems : styles.tiles}
            style={{ "--columns": columns }}
          >
            {items.map(({ title: label, icon, description, to }) => (
              <li key={label}>
                {compact ? (
                  <span aria-disabled="true">{label}</span>
                ) : to ? (
                  <Link className={styles.tile} to={to}>
                    <span className={styles.tileIcon} aria-hidden="true">
                      {icon}
                    </span>
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </Link>
                ) : (
                  <div className={styles.tile} aria-disabled="true">
                    <span className={styles.tileIcon} aria-hidden="true">
                      {icon}
                    </span>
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
