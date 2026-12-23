import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getPersonas } from "../../api/chat/chatApi.js";
import { getProfile } from "../../api/member/memberApi.js";
import { formatBirthdayCountdown } from "../../utils/member/formatBirthdayCountdown.js";
import { formatDaysTogether } from "../../utils/member/formatDaysTogether.js";
import useMySubscription from "../../hooks/subscription/useMySubscription.js";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";
import PersonaPortrait from "../../components/image/PersonaPortrait.jsx";
import styles from "./MyHome.module.css";

// 줄에는 5칸을 놓는다. 구독 상태의 한도(무료 3·구독 5)까지 쓰고, 나머지 칸은 유료 칸이라 잠가 보여준다.
const TOTAL_SLOT_COUNT = 5;

// 페르소나 줄의 5칸을 만든다. 페르소나 → (한도가 남으면) 만들기 칸 → 빈 칸 → 잠긴 칸 순서다.
const buildSlots = (personas, limit) => {
  const slots = personas.slice(0, TOTAL_SLOT_COUNT).map((persona) => ({ type: "persona", persona }));
  if (slots.length < limit) slots.push({ type: "create" });
  while (slots.length < limit) slots.push({ type: "empty" });
  while (slots.length < TOTAL_SLOT_COUNT) slots.push({ type: "locked" });
  return slots;
};

/** 페르소나 줄의 한 칸이다. 사진이 없으면 이름 첫 글자를 보여준다. */
function PersonaSlot({ slot, index }) {
  if (slot.type === "persona") {
    const { persona } = slot;
    return (
      <Link
        to={`/personas/${persona.personaId}/settings`}
        className={styles.slot}
        aria-label={`${persona.name} 설정`}
      >
        <PersonaPortrait imageId={persona.imageId} name={persona.name} />
      </Link>
    );
  }
  if (slot.type === "create") {
    return (
      <Link to="/personas/new/start" className={styles.slotCreate} aria-label="새 페르소나 만들기">
        +
      </Link>
    );
  }
  if (slot.type === "empty") return <span className={styles.slotEmpty} aria-hidden="true" />;
  // 잠긴 칸(유료 칸)은 구독 관리로 간다.
  return (
    <Link to={SUBSCRIPTION_PATH} className={styles.slotLocked} aria-label={`잠긴 칸 ${index + 1} (유료) 구독 안내`}>
      🔒
    </Link>
  );
}

/**
 * 마이 홈(M_Home). 나를 가운데 큰 동그라미로 보여주고, 아래에 내 페르소나 줄과 함께한 날·생일을 둔다.
 * 동그라미는 나의 정보로, 톱니는 마이 설정으로, 아래 "MAJUHADA"는 마주 홈으로 간다.
 * 와이어프레임의 새 메시지 배지는 알림 기능이 없어서 뺐다.
 */
export default function MyHome() {
  const { personaLimit } = useMySubscription();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [personas, setPersonas] = useState(null);
  const [loadError, setLoadError] = useState("");
  // 다시 시도할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);

  // 내 정보와 페르소나 목록을 함께 불러온다. 둘 다 와야 화면을 그린다.
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getProfile(controller.signal), getPersonas(controller.signal)])
      .then(([profileData, personaList]) => {
        if (controller.signal.aborted) return;
        setProfile(profileData);
        setPersonas(Array.isArray(personaList) ? personaList : []);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError("내 정보를 불러오지 못했어요.");
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setLoadError("");
    setAttempt((value) => value + 1);
  };

  const birthdayCountdown = profile ? formatBirthdayCountdown(profile.birthday) : null;
  const daysLine = profile
    ? [`함께한 지 ${formatDaysTogether(profile.createdAt)}`, birthdayCountdown && `생일까지 ${birthdayCountdown}`]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <main className={`phone ${styles.page}`}>
      <header className={styles.brand}>
        <span className={styles.brandText}>My</span>
      </header>
      {loadError ? (
        <div className={styles.status}>
          <p role="alert">{loadError}</p>
          <button type="button" className={styles.retry} onClick={retry}>
            다시 불러오기
          </button>
        </div>
      ) : !profile ? (
        <p role="status" className={styles.status}>
          불러오는 중이에요.
        </p>
      ) : (
        <>
          <div className={styles.greeting}>
            <h1 className={styles.title}>오늘의 나, {profile.nickname}</h1>
            <p className={styles.subtitle}>
              나의 페르소나 {personas.length} / {personaLimit} · 가운데를 누르면 내 정보
            </p>
          </div>
          <div className={styles.stage}>
            <Link to="/my/profile" className={styles.me} aria-label="내 정보 보기">
              {Array.from(profile.nickname)[0]}
            </Link>
            <button
              type="button"
              className={styles.gear}
              aria-label="마이 설정"
              onClick={() => navigate("/my/settings")}
            >
              ⚙
            </button>
          </div>
          <ul className={styles.slots} aria-label="나의 페르소나">
            {buildSlots(personas, personaLimit).map((slot, index) => (
              <li key={slot.type === "persona" ? slot.persona.personaId : `${slot.type}-${index}`}>
                <PersonaSlot slot={slot} index={index} />
              </li>
            ))}
          </ul>
          <div className={styles.meInfo}>
            <p className={styles.nickname}>{profile.nickname}</p>
            <p className={styles.days}>{daysLine}</p>
          </div>
          <Link to="/my/days/new" className={styles.addDay}>
            + 나의 날 추가
          </Link>
        </>
      )}
      <nav className={styles.footer}>
        <Link to="/maju" className={styles.toMaju} aria-label="마주하기로 넘기기">
          MAJUHADA <span aria-hidden="true">›</span>
        </Link>
      </nav>
    </main>
  );
}
