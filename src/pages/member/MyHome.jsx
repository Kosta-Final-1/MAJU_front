import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getPersonas } from "../../api/chat/chatApi.js";
import { getProfile } from "../../api/member/memberApi.js";
import { formatBirthdayCountdown } from "../../utils/member/formatBirthdayCountdown.js";
import { formatDaysTogether } from "../../utils/member/formatDaysTogether.js";
import styles from "./MyHome.module.css";

// 무료는 3칸까지 쓰고, 나머지 2칸은 유료 칸이라 잠가 보여준다.
const FREE_SLOT_COUNT = 3;
const TOTAL_SLOT_COUNT = 5;
const NOT_READY = "준비 중이에요.";

// 페르소나 줄의 5칸을 만든다. 페르소나 → (자리가 남으면) 만들기 칸 → 잠긴 칸 순서다.
const buildSlots = (personas) => {
  const slots = personas.slice(0, TOTAL_SLOT_COUNT).map((persona) => ({ type: "persona", persona }));
  if (slots.length < FREE_SLOT_COUNT) slots.push({ type: "create" });
  while (slots.length < FREE_SLOT_COUNT) slots.push({ type: "empty" });
  while (slots.length < TOTAL_SLOT_COUNT) slots.push({ type: "locked" });
  return slots;
};

/** 페르소나 줄의 한 칸이다. 사진 API가 없어서 이름 첫 글자를 보여준다. */
function PersonaSlot({ slot, index, onNotReady }) {
  if (slot.type === "persona") {
    const { persona } = slot;
    return (
      <Link
        to={`/personas/${persona.personaId}/settings`}
        className={styles.slot}
        aria-label={`${persona.name} 설정`}
      >
        {Array.from(persona.name)[0]}
      </Link>
    );
  }
  if (slot.type === "create") {
    return (
      <Link to="/personas/new" className={styles.slotCreate} aria-label="새 페르소나 만들기">
        +
      </Link>
    );
  }
  if (slot.type === "empty") return <span className={styles.slotEmpty} aria-hidden="true" />;
  // 잠긴 칸은 구독 화면으로 가야 하지만 아직 없어서 안내만 한다.
  return (
    <button
      type="button"
      className={styles.slotLocked}
      aria-label={`잠긴 칸 ${index + 1} (유료)`}
      onClick={onNotReady}
    >
      🔒
    </button>
  );
}

/**
 * 마이 홈(M_Home). 나를 가운데 큰 동그라미로 보여주고, 아래에 내 페르소나 줄과 함께한 날·생일을 둔다.
 * 동그라미는 나의 정보로, 톱니는 마이 설정으로, 아래 "MAJUHADA"는 마주 홈으로 간다.
 * 와이어프레임의 새 메시지 배지는 알림 기능이 없어서 뺐다.
 */
export default function MyHome() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [personas, setPersonas] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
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
  const showNotReady = () => setNotice(NOT_READY);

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
              나의 페르소나 {personas.length} / {FREE_SLOT_COUNT} · 가운데를 누르면 내 정보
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
            {buildSlots(personas).map((slot, index) => (
              <li key={slot.type === "persona" ? slot.persona.personaId : `${slot.type}-${index}`}>
                <PersonaSlot slot={slot} index={index} onNotReady={showNotReady} />
              </li>
            ))}
          </ul>
          <div className={styles.meInfo}>
            <p className={styles.nickname}>{profile.nickname}</p>
            <p className={styles.days}>{daysLine}</p>
          </div>
          {/* 나의 날 화면은 다음 작업에서 만든다. */}
          <button type="button" className={styles.addDay} onClick={showNotReady}>
            + 나의 날 추가
          </button>
          {notice && (
            <p role="status" className={styles.notice}>
              {notice}
            </p>
          )}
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
