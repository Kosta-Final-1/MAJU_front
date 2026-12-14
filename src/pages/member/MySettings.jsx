import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { Link, Outlet, useMatch } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { getProfile } from "../../api/member/memberApi.js";
import styles from "./Member.module.css";

export default function MySettings() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const isEditing = Boolean(useMatch("/my/profile/edit"));
  const isSignedIn = hasActiveSession();

  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();

    getProfile(controller.signal).then(setProfile).catch((cause) => {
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
        <Link to={isEditing ? "/my" : "/start"} aria-label="뒤로 가기">‹</Link>
        <h1>{isEditing ? "회원정보 수정" : "마이 설정"}</h1>
      </header>
      {needsLogin ? (
        <>
          <p>회원정보를 보려면 로그인해 주세요.</p>
          <Link className={styles.action} to="/login" replace>로그인</Link>
        </>
      ) : error ? (
        <>
          <p role="alert">회원정보를 불러오지 못했어요.</p>
          <button className={styles.action} type="button" onClick={() => {
            setError("");
            setAttempt((value) => value + 1);
          }}>다시 시도</button>
        </>
      ) : profile && isEditing ? (
        <Outlet context={{
          profile,
          onUpdate: setProfile,
          onUnauthorized: () => setError("login"),
        }} />
      ) : profile ? (
        <>
          <div className={styles.summary}>
            <span className={styles.avatar} aria-hidden="true">
              {Array.from(profile.nickname)[0]}
            </span>
            <div><strong>{profile.nickname}</strong><div>{profile.email}</div></div>
          </div>
          <section className={styles.card}>
            <h2>나의 정보</h2>
            <dl>
              <dt>이메일</dt><dd>{profile.email}</dd>
              <dt>닉네임</dt><dd>{profile.nickname}</dd>
            </dl>
            <Link className={styles.action} to="/my/profile/edit">회원정보 수정</Link>
          </section>
        </>
      ) : <p role="status">회원정보를 불러오는 중이에요.</p>}
    </main>
  );
}
