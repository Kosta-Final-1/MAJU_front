import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import { getProfile, updateProfile } from "../../api/member/memberApi.js";
import BirthdayPicker from "../../components/birthday/BirthdayPicker.jsx";
import SlideLink from "../../components/common/SlideLink.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import BubbleScene from "../../components/scene/BubbleScene.jsx";
import { startOnboarding } from "../../components/welcome/onboardingFlag.js";
import { clearMyInfoDraft, readMyInfoDraft, saveMyInfoDraft } from "../../utils/member/myInfoDraft.js";
import styles from "./WelcomeMyInfo.module.css";

const WELCOME_PATH = "/welcome";
const NICKNAME_MIN = 2;
const NICKNAME_MAX = 15;
const TYPING_PAUSE = 900; // 닉네임을 다 쓴 것으로 보는, 입력이 멈춘 시간(ms)

const countLetters = (text) => [...text].length;

function Header() {
  return (
    <header className={styles.header}>
      <SlideLink to={WELCOME_PATH} replace isBack aria-label="뒤로" className={styles.backLink}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#eef3ff" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </SlideLink>
      <span className={styles.headerTitle}>나의 정보</span>
    </header>
  );
}

/**
 * 나의 정보 입력 폼. 닉네임을 먼저 묻고, 다 쓰면 그 아래에 생일 칸이 나타난다. 처음 값은 임시 저장한 초안이 있으면 초안, 없으면 서버에 저장된 값이다.
 * 입력이 바뀔 때마다 이 브라우저에 초안을 저장하고, 서버 저장에 성공하면 초안을 지운다.
 */
function MyInfoForm({ profile }) {
  const navigate = useNavigate();
  const [initial] = useState(() => {
    const draft = readMyInfoDraft(profile.id);
    return {
      nickname: draft?.nickname ?? profile.nickname ?? "",
      birthday: draft?.birthday ?? profile.birthday ?? null,
    };
  });
  const [nickname, setNickname] = useState(initial.nickname);
  const [birthday, setBirthday] = useState({ value: initial.birthday, isPartial: false });
  // 생일을 이미 적어 둔 사람에게는 처음부터 두 칸을 다 보여준다.
  const [isBirthdayOpen, setIsBirthdayOpen] = useState(Boolean(initial.birthday));
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const typingTimer = useRef(0);

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  const handleNicknameChange = (event) => {
    setNickname(event.target.value);
    setError("");
    saveMyInfoDraft(profile.id, { nickname: event.target.value, birthday: birthday.value });
    clearTimeout(typingTimer.current);
    if (countLetters(event.target.value.trim()) >= NICKNAME_MIN) {
      typingTimer.current = setTimeout(() => setIsBirthdayOpen(true), TYPING_PAUSE);
    }
  };
  const handleBirthdayChange = (selection) => {
    setBirthday(selection);
    setError("");
    // 연·월·일을 다 고르기 전(isPartial)에는 생일 없이 닉네임만 남겨 둔다.
    saveMyInfoDraft(profile.id, { nickname, birthday: selection.value });
  };

  const trimmedNickname = nickname.trim();
  const canSubmit = trimmedNickname.length > 0 && Boolean(birthday.value) && !birthday.isPartial;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current || (isBirthdayOpen && !canSubmit)) return;
    const nicknameLength = countLetters(trimmedNickname);
    if (nicknameLength < NICKNAME_MIN || nicknameLength > NICKNAME_MAX) {
      setError(`닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해 주세요.`);
      return;
    }
    // 생일 칸이 나타나기 전에는 저장하지 않고 생일을 묻는다.
    if (!isBirthdayOpen) {
      clearTimeout(typingTimer.current);
      event.currentTarget.elements.namedItem("nickname").blur();
      setIsBirthdayOpen(true);
      return;
    }

    // 바뀐 칸만 보낸다. 서버는 보낸 칸만 고친다.
    const changes = {};
    if (trimmedNickname !== profile.nickname) changes.nickname = trimmedNickname;
    if (birthday.value !== profile.birthday) changes.birthday = birthday.value;

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      if (Object.keys(changes).length) await updateProfile(changes);
      clearMyInfoDraft(profile.id);
      startOnboarding(profile.id);
      slideToPage(() => navigate(WELCOME_PATH, { replace: true }), true);
    } catch (cause) {
      // 401은 세션 만료 화면으로 이미 옮겨 가므로 문구를 띄우지 않는다.
      if (isAxiosError(cause) && cause.response?.status === 401) return;
      setError("나의 정보를 저장하지 못했어요. 입력한 내용은 남겨 두었어요. 다시 시도해 주세요.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const isNicknameReady = countLetters(trimmedNickname) >= NICKNAME_MIN;
  let title = "뭐라고 불러 드릴까요?";
  let description = "페르소나가 이 이름으로 불러 줄 거예요";
  let footHint = isNicknameReady ? "확인을 누르면 생일을 물어볼게요" : "닉네임부터 적어 주세요";
  if (isBirthdayOpen && isNicknameReady) {
    title = canSubmit ? "좋아요, 다 됐어요!" : `${trimmedNickname}님, 생일은 언제예요?`;
    description = canSubmit ? "다음을 누르면 저장돼요" : "그날을 기억했다가 먼저 축하해 드릴게요";
    footHint = canSubmit ? "" : "생일을 고르면 다음 버튼이 켜져요";
  }

  return (
    <form className={styles.screen} onSubmit={handleSubmit}>
      <Header />
      <BubbleScene who={-1} look={0.12} size={1.15} fit={230} />
      <div className={styles.glow}></div>
      <div className={styles.copy} aria-live="polite">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <fieldset className={styles.fields} disabled={isSubmitting}>
        <label>
          <span className={styles.label}>닉네임</span>
          <span className={styles.inputBox}>
            <input
              name="nickname"
              value={nickname}
              onChange={handleNicknameChange}
              placeholder={`${NICKNAME_MIN}~${NICKNAME_MAX}자로 적어 주세요`}
              autoComplete="nickname"
              maxLength={NICKNAME_MAX}
            />
            {!isBirthdayOpen && (
              <button type="submit" className={styles.confirmButton} disabled={!isNicknameReady}>
                확인
              </button>
            )}
          </span>
        </label>
        {isBirthdayOpen && (
          <div className={initial.birthday ? styles.birthday : styles.newBirthday}>
            <div>
              <BirthdayPicker
                label="내 생일"
                hint="생일에 페르소나가 먼저 축하해 줘요. 나중에 수정할 수 있지만 삭제할 수는 없어요."
                defaultValue={initial.birthday}
                allowEmpty={!profile.birthday}
                disabled={isSubmitting}
                onChange={handleBirthdayChange}
              />
            </div>
          </div>
        )}
      </fieldset>
      <div className={isBirthdayOpen ? styles.gap : styles.birthdayGap}></div>
      <div className={styles.footer}>
        {error ? (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        ) : (
          <p className={styles.footHint}>{footHint}</p>
        )}
        <button type="submit" className={styles.nextButton} disabled={!isBirthdayOpen || !canSubmit || isSubmitting}>
          {isSubmitting ? "저장하는 중…" : "다음"}
        </button>
      </div>
    </form>
  );
}

/** 첫 사용자 나의 정보 화면(F3_MyInfo). 닉네임과 생일을 받고 환영 화면으로 돌아간다. */
export default function WelcomeMyInfo() {
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getProfile(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError("나의 정보를 불러오지 못했어요.");
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setLoadError("");
    setAttempt((value) => value + 1);
  };

  return (
    <main className="phone">
      {profile && !loadError ? (
        <MyInfoForm profile={profile} />
      ) : (
        <div className={styles.screen}>
          <Header />
          <div className={styles.notice}>
            {loadError ? (
              <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
            ) : (
              <StatusMessage message="불러오는 중이에요." />
            )}
          </div>
        </div>
      )}
    </main>
  );
}
