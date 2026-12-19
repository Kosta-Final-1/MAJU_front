import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { getProfile, updateProfile } from "../../api/member/memberApi.js";
import BirthdayPicker from "../../components/birthday/BirthdayPicker.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import { clearMyInfoDraft, readMyInfoDraft, saveMyInfoDraft } from "../../utils/member/myInfoDraft.js";
import styles from "./WelcomeMyInfo.module.css";

const WELCOME_PATH = "/welcome";
const NICKNAME_MIN = 2;
const NICKNAME_MAX = 15;

/**
 * 나의 정보 입력 폼. 처음 값은 임시 저장한 초안이 있으면 초안, 없으면 서버에 저장된 값이다.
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
  const [isDraftSaved, setIsDraftSaved] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const saveDraft = (next) => {
    saveMyInfoDraft(profile.id, next);
    setIsDraftSaved(true);
  };
  const handleNicknameChange = (event) => {
    setNickname(event.target.value);
    setError("");
    saveDraft({ nickname: event.target.value, birthday: birthday.value });
  };
  const handleBirthdayChange = (selection) => {
    setBirthday(selection);
    setError("");
    // 연·월·일을 다 고르기 전(isPartial)에는 생일 없이 닉네임만 남겨 둔다.
    saveDraft({ nickname, birthday: selection.value });
  };

  const trimmedNickname = nickname.trim();
  const canSubmit = trimmedNickname.length > 0 && Boolean(birthday.value) && !birthday.isPartial;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current || !canSubmit) return;
    const nicknameLength = [...trimmedNickname].length;
    if (nicknameLength < NICKNAME_MIN || nicknameLength > NICKNAME_MAX) {
      setError(`닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해 주세요.`);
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
      navigate(WELCOME_PATH, { replace: true });
    } catch (cause) {
      // 401은 세션 만료 화면으로 이미 옮겨 가므로 문구를 띄우지 않는다.
      if (isAxiosError(cause) && cause.response?.status === 401) return;
      setError("나의 정보를 저장하지 못했어요. 입력한 내용은 남겨 두었어요. 다시 시도해 주세요.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.scroll}>
        <div className={styles.intro}>
          <p className={styles.caption}>
            처음 한 번만 · 나 → 그 사람
            {isDraftSaved && <span className={styles.savedBadge}>✓ 자동 저장 중</span>}
          </p>
          <h1>먼저 나를 알려주세요.</h1>
        </div>
        {/* 회원 사진 API가 없어서 닉네임 첫 글자로 대신한다. */}
        <span className={styles.avatar} aria-hidden="true">
          {[...(trimmedNickname || "나")][0]}
        </span>
        <fieldset className={styles.fields} disabled={isSubmitting}>
          <div className={styles.field}>
            <span className={styles.label}>이메일</span>
            <span className={styles.email}>{profile.email}</span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>비밀번호</span>
            <Link to="/my/profile/edit" state={{ changePassword: true }} className={styles.passwordLink}>
              <span>비밀번호 변경</span>
              <span aria-hidden="true">›</span>
            </Link>
            <span className={styles.hint}>비밀번호는 여기서 보여주지 않아요.</span>
          </div>
          <label className={styles.field}>
            <span className={styles.label}>닉네임 *</span>
            <input
              name="nickname"
              value={nickname}
              onChange={handleNicknameChange}
              placeholder="내 이름"
              autoComplete="nickname"
              maxLength={NICKNAME_MAX}
              className={styles.input}
            />
          </label>
          <BirthdayPicker
            label="내 생일 *"
            hint="생일에 페르소나들이 먼저 축하해줘요. 등록 후 수정할 수 있지만 삭제할 수 없어요."
            defaultValue={initial.birthday}
            allowEmpty={!profile.birthday}
            disabled={isSubmitting}
            onChange={handleBirthdayChange}
          />
        </fieldset>
      </div>
      <div className={styles.bottom}>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <button type="submit" className={styles.nextButton} disabled={!canSubmit || isSubmitting}>
          {isSubmitting ? "저장하는 중…" : "다음"}
        </button>
        {!canSubmit && <p className={styles.footHint}>닉네임과 생일을 채우면 다음 버튼이 켜져요</p>}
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
    <main className={`phone ${styles.page}`}>
      <header className={styles.header}>
        <Link to={WELCOME_PATH} replace aria-label="뒤로" className={styles.backLink}>
          ‹
        </Link>
        <span className={styles.headerTitle}>나의 정보</span>
      </header>
      {loadError ? (
        <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
      ) : profile ? (
        <MyInfoForm profile={profile} />
      ) : (
        <StatusMessage message="불러오는 중이에요." />
      )}
    </main>
  );
}
