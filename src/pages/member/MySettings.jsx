import { useEffect, useState } from "react";
import { useLocation, useMatch } from "react-router-dom";
import { getProfile } from "../../api/member/memberApi.js";
import SettingIcon from "../../components/common/SettingIcon.jsx";
import screenStyles from "../../components/common/settingsScreen.module.css";
import SlideLink from "../../components/common/SlideLink.jsx";
import useGoBack from "../../hooks/common/useGoBack.js";
import ProfileEdit from "./ProfileEdit.jsx";
import SettingsMenu from "./SettingsMenu.jsx";
import styles from "./Member.module.css";
import profileStyles from "./ProfileEdit.module.css";

export default function MySettings() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { pathname } = useLocation();
  // 나의 정보에서 바로 고친다. 예전 수정 주소(/my/profile/edit)로 들어와도 같은 화면이다.
  const isProfile = Boolean(useMatch("/my/profile/*"));
  // 마이페이지는 마주하기로, 나의 정보는 마이페이지로 돌아간다.
  // 주소로 바로 열어 직전 화면이 없을 때만 쓰고, 보통은 들어온 화면으로 돌아간다.
  const backTo = isProfile ? "/my/settings" : "/maju";
  const { goBack } = useGoBack(backTo);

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

  // 주소가 바뀌면 새로 그려야 화면이 옆으로 밀리며 넘어간다.
  return (
    <main key={pathname} className={isProfile ? profileStyles.screen : screenStyles.screen}>
      <header className={isProfile ? profileStyles.header : undefined}>
        {isSubmitting ? (
          <span aria-label="뒤로 가기" aria-disabled="true"><SettingIcon name="back" /></span>
        ) : (
          <SlideLink to={backTo} replace isBack onSlide={isProfile ? goBack : undefined}
            aria-label={isProfile ? "뒤로 가기" : "닫고 마주하기로"}>
            <SettingIcon name={isProfile ? "back" : "close"} />
          </SlideLink>
        )}
        <h1>{isProfile ? "나의 정보" : "마이페이지"}</h1>
      </header>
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
      ) : profile && isProfile ? (
        <ProfileEdit
          profile={profile}
          onUpdate={setProfile}
          isSubmitting={isSubmitting}
          onSubmittingChange={setIsSubmitting}
        />
      ) : profile ? (
        <SettingsMenu profile={profile} />
      ) : (
        <p role="status">회원정보를 불러오는 중이에요.</p>
      )}
    </main>
  );
}
