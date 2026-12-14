import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useMatch } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { getProfile } from "../../api/member/memberApi.js";
import Interests from "./Interests.jsx";
import SettingsMenu from "./SettingsMenu.jsx";
import styles from "./Member.module.css";

export default function MySettings() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const isProfile = Boolean(useMatch("/my/profile"));
  const isInterests = Boolean(useMatch("/my/interests"));
  const title = isInterests ? "관심사 · 선톡" : isProfile ? "나의 정보" : "마이 설정";
  const isSignedIn = hasActiveSession();

  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();

    getProfile(controller.signal)
      .then(setProfile)
      .catch((cause) => {
        if (controller.signal.aborted) return;
        const status = isAxiosError(cause) ? cause.response?.status : undefined;
        setError(status === 401 || status === 403 ? "login" : "request");
      });

    return () => controller.abort();
  }, [attempt, isSignedIn]);

  const needsLogin = !isSignedIn || error === "login";

  return (
    <main className={`phone ${styles.page}`}>
      <header className={styles.header}>
        <Link to={isProfile || isInterests ? "/my" : "/start"} aria-label="뒤로 가기">
          ‹
        </Link>
        <h1>{title}</h1>
      </header>
      <div className={styles.scrollContent}>
        {needsLogin ? (
          <>
            <p>회원정보를 보려면 로그인해 주세요.</p>
            <Link className={styles.action} to="/login" replace>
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
        ) : profile && isProfile ? (
          <dl className={styles.card}>
            <dt>이메일</dt>
            <dd>{profile.email}</dd>
            <dt>닉네임</dt>
            <dd>{profile.nickname}</dd>
            <dt>생일</dt>
            <dd>미 등록</dd>
          </dl>
        ) : profile && isInterests ? (
          <Interests memberId={profile.id} />
        ) : profile ? (
          <SettingsMenu profile={profile} />
        ) : (
          <p role="status">회원정보를 불러오는 중이에요.</p>
        )}
      </div>
    </main>
  );
}
