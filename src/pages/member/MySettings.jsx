import { useEffect, useState, useSyncExternalStore } from "react";
import { isAxiosError } from "axios";
import { Link, useMatch } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import { getProfile } from "../../api/member/memberApi.js";
import { getPersonaCount } from "../../api/persona/personaApi.js";
import ProfileDetails from "../../components/member/ProfileDetails.jsx";
import Interests from "./Interests.jsx";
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
  const isInterests = Boolean(useMatch("/my/interests"));
  const title = isEditing
    ? "회원정보 수정"
    : isInterests
      ? "관심사 · 선톡"
      : isProfile
        ? "나의 정보"
        : "마이 설정";
  const backTo = isEditing ? "/my/profile" : isProfile || isInterests ? "/my" : "/start";
  const isSignedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);

  // TODO(MAJU-15 후속): 백엔드 API 계약이 정해지면 아래 항목을 연동한다.
  // - 관심사: 선택하거나 직접 입력한 관심사를 서버에서 조회·저장한다.
  // - 선톡: 시간대와 ‘선톡 받지 않기’를 서버에 저장하고 발송에 반영한다.
  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();

    getProfile(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch((cause) => {
        if (controller.signal.aborted) return;
        const status = isAxiosError(cause) ? cause.response?.status : undefined;
        setError(status === 401 ? "login" : "request");
      });

    return () => controller.abort();
  }, [attempt, isSignedIn]);

  useEffect(() => {
    if (!isSignedIn || !isSettingsHome) return;
    const controller = new AbortController();

    getPersonaCount(controller.signal)
      .then((count) => {
        if (!controller.signal.aborted) setPersonaCount(count);
      })
      .catch(() => {
        if (!controller.signal.aborted) setPersonaCount(null);
      });

    return () => controller.abort();
  }, [isSettingsHome, isSignedIn]);

  const needsLogin = !isSignedIn || error === "login";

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
        {needsLogin ? (
          <>
            <p>회원정보를 보려면 로그인해 주세요.</p>
            <Link className={styles.action} to="/login" state={{ fromApp: true }} replace>
              로그인
            </Link>
          </>
        ) : error ? (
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
        ) : profile && isInterests ? (
          <Interests memberId={profile.id} />
        ) : profile ? (
          <SettingsMenu profile={{ ...profile, personaCount }} />
        ) : (
          <p role="status">회원정보를 불러오는 중이에요.</p>
        )}
      </div>
    </main>
  );
}
