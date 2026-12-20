import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../../api/auth/authApi.js";
import { withdraw } from "../../api/member/memberApi.js";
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
  { title: "계정", compact: true, items: [{ title: "로그아웃", action: "logout" }, { title: "회원 탈퇴", action: "withdraw" }] },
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
  const navigate = useNavigate();
  const [pendingAction, setPendingAction] = useState(null);
  const [accountError, setAccountError] = useState("");

  async function handleAccountAction(action) {
    if (pendingAction) return;
    if (action === "withdraw" && !window.confirm("정말 회원 탈퇴하시겠어요? 탈퇴하면 계정을 복구할 수 없습니다.")) return;

    setPendingAction(action);
    setAccountError("");
    let result;
    try {
      result = await (action === "withdraw" ? withdraw() : logout());
    } catch {
      setAccountError(action === "withdraw" ? "회원 탈퇴에 실패했어요. 다시 시도해 주세요." : "로그아웃에 실패했어요. 다시 시도해 주세요.");
      return;
    } finally {
      setPendingAction(null);
    }
    if (!result.cleanupSucceeded) {
      const completed = action === "withdraw" ? "회원 탈퇴가" : "로그아웃이";
      window.alert(completed + " 완료됐지만 로그인 정보가 남아 있을 수 있어요. 브라우저에서 이 사이트의 데이터를 삭제해 주세요.");
    }
    navigate("/start", { replace: true });
  }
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
          <dd>{profile.personaCount ?? "—"}/{DEFAULT_PERSONA_LIMIT}</dd>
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
            {items.map(({ title: label, icon, description, to, action }) => (
              <li key={label}>
                {compact ? (
                  action ? (
                    <button type="button" disabled={Boolean(pendingAction)} onClick={() => handleAccountAction(action)}>
                      {pendingAction === action ? label + " 중…" : label}
                    </button>
                  ) : (
                    <span aria-disabled="true">{label}</span>
                  )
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
          {compact && accountError && <p role="alert" className={styles.error}>{accountError}</p>}
        </section>
      ))}
    </>
  );
}
