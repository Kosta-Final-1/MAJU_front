import { useEffect, useState } from "react";
import { Link, useMatch } from "react-router-dom";
import { getProfile } from "../../api/member/memberApi.js";
import { getPersonaCount } from "../../api/persona/personaApi.js";
import ProfileDetails from "../../components/member/ProfileDetails.jsx";
import ProfileEdit from "./ProfileEdit.jsx";
import SettingsMenu from "./SettingsMenu.jsx";
import styles from "./Member.module.css";

export default function MySettings() {
  const [profile, setProfile] = useState(null);
  const [personaCount, setPersonaCount] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSettingsHome = Boolean(useMatch("/my"));
  const isProfile = Boolean(useMatch("/my/profile"));
  const isEditing = Boolean(useMatch("/my/profile/edit"));
  const title = isEditing ? "회원정보 수정" : isProfile ? "나의 정보" : "마이 설정";
  const backTo = isEditing ? "/my/profile" : isProfile ? "/my" : "/start";

  // TODO(MAJU-15 후속): 백엔드 API 계약이 정해지면 아래 항목을 연동한다.
  useEffect(() => {
    const controller = new AbortController();

    getProfile(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError("request");
      });

    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!isSettingsHome) return;
    const controller = new AbortController();

    getPersonaCount(controller.signal)
      .then((count) => {
        if (!controller.signal.aborted) setPersonaCount(count);
      })
      .catch(() => {
        if (!controller.signal.aborted) setPersonaCount(null);
      });

    return () => controller.abort();
  }, [isSettingsHome]);

  return (
    <main className={`phone ${styles.page}`}>
      <header className={styles.header}>
        {isEditing && isSubmitting ? (
          <span aria-label="뒤로 가기" aria-disabled="true">‹</span>
        ) : (
          <Link to={backTo} aria-label="뒤로 가기">‹</Link>
        )}
        <h1>{title}</h1>
      </header>
      <div className={styles.scrollContent}>
        {error ? (
          <>
            <p role="alert">회원정보를 불러오지 못했어요.</p>
            <button
              className={styles.action}
              type="button"
              onClick={() => {
                setError("");
                setAttempt((value) => value + 1);
              }}
            >
              다시 시도
            </button>
          </>
        ) : profile && isEditing ? (
          <ProfileEdit
            profile={profile}
            onUpdate={setProfile}
            isSubmitting={isSubmitting}
            onSubmittingChange={setIsSubmitting}
          />
        ) : profile && isProfile ? (
          <ProfileDetails profile={profile} />
        ) : profile ? (
          <SettingsMenu profile={{ ...profile, personaCount }} />
        ) : (
          <p role="status">회원정보를 불러오는 중이에요.</p>
        )}
      </div>
    </main>
  );
}
