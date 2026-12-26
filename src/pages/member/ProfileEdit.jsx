import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { useBeforeUnload, useBlocker, useLocation, useNavigate } from "react-router-dom";
import useGoBack from "../../hooks/common/useGoBack.js";
import { changePassword, getProfile, updateProfile } from "../../api/member/memberApi.js";
import { slideToPage } from "../../components/common/pageSlide.js";
import BirthdayPicker from "../../components/birthday/BirthdayPicker.jsx";
import styles from "./ProfileEdit.module.css";

const PASSWORD_PATTERN = "[A-Za-z0-9]{4,30}";
const PASSWORD_REGEX = new RegExp(`^${PASSWORD_PATTERN}$`);
// [칸 이름, 비었을 때 문구]. 형식이 틀리면 공통 문구를 쓴다.
const PASSWORD_FIELDS = [
  ["currentPassword", "현재 비밀번호를 입력해 주세요."],
  ["newPassword", "새 비밀번호를 입력해 주세요."],
  ["passwordConfirmation", "새 비밀번호를 한 번 더 입력해 주세요."],
];
// [칸 이름, 제목, 자동 완성, 안내 글]
const PASSWORD_INPUTS = [
  ["currentPassword", "현재 비밀번호", "current-password", "지금 쓰는 비밀번호"],
  ["newPassword", "새 비밀번호", "new-password", "영문 또는 숫자 4~30자"],
  ["passwordConfirmation", "새 비밀번호 확인", "new-password", "새 비밀번호 다시 입력"],
];
const PROFILE_FORM_ID = "profile-form";
const PASSWORD_FORMAT_MESSAGE = "비밀번호는 영문 또는 숫자 4~30자로 입력해 주세요.";

// 비밀번호 칸 세 개를 순서대로 검사해 첫 번째 문제의 안내 문구를 돌려준다. 문제가 없으면 "".
function passwordFieldsMessage(fields) {
  for (const [name, emptyMessage] of PASSWORD_FIELDS) {
    const value = fields.get(name);
    if (!value) return emptyMessage;
    if (!PASSWORD_REGEX.test(value)) return PASSWORD_FORMAT_MESSAGE;
  }
  return "";
}

function isSaveOutcomeUncertain(cause) {
  if (!isAxiosError(cause)) return false;
  const status = cause.response?.status;
  return status === undefined ? Boolean(cause.request) : status === 408 || status >= 500;
}

function matchesProfileChanges(profile, changes) {
  return Object.entries(changes).every(([field, value]) => profile[field] === value);
}

export default function ProfileEdit({ profile, onUpdate, isSubmitting, onSubmittingChange }) {
  const { state } = useLocation();
  const [birthdaySelection, setBirthdaySelection] = useState({
    value: profile.birthday,
    isPartial: false,
  });
  const [isChangingPassword, setIsChangingPassword] = useState(state?.changePassword === true);
  const savePending = useRef(false);
  const unconfirmedChanges = useRef(null);
  const savedDialogRef = useRef(null);
  const isActive = useRef(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordChanged, setPasswordChanged] = useState(false);
  const navigate = useNavigate();
  const { goBack: leave } = useGoBack("/my/settings");
  const goBack = () => slideToPage(leave, true);
  useEffect(() => {
    isActive.current = true;
    return () => {
      isActive.current = false;
    };
  }, []);
  const blocker = useBlocker(({ nextLocation }) =>
    (savePending.current || savedDialogRef.current?.open) &&
      nextLocation.pathname !== "/session-expired",
  );
  useEffect(() => {
    if (blocker.state === "blocked") blocker.reset();
  }, [blocker]);
  useBeforeUnload((event) => {
    if (!savePending.current) return;
    event.preventDefault();
    event.returnValue = true;
  });

  const setSubmitting = (pending) => {
    savePending.current = pending;
    onSubmittingChange(pending);
  };

  const refreshProfile = async () => {
    try {
      const latestProfile = await getProfile();
      onUpdate(latestProfile);
      return latestProfile;
    } catch (cause) {
      if (isAxiosError(cause) && cause.response?.status === 401) return null;
      setError("저장 결과를 확인하지 못했어요. 입력한 내용은 유지했어요. 다시 시도해 주세요.");
      return null;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (savePending.current) return;

    const fields = new FormData(event.currentTarget);
    const nickname = fields.get("nickname").trim();
    const nicknameLength = Array.from(nickname).length;
    if (nicknameLength < 2 || nicknameLength > 15) {
      setError("닉네임은 2~15자로 입력해 주세요.");
      return;
    }

    if (birthdaySelection.isPartial) {
      setError("생일의 연도, 월, 일을 확인해 주세요.");
      return;
    }
    const birthday = birthdaySelection.value;
    setError("");
    setSubmitting(true);
    try {
      const previousChanges = unconfirmedChanges.current;
      const currentProfile = previousChanges ? await refreshProfile() : profile;
      if (!currentProfile || !isActive.current) return;

      const changes = {};
      if (nickname !== currentProfile.nickname) changes.nickname = nickname;
      if (birthday && birthday !== currentProfile.birthday) changes.birthday = birthday;

      if (!Object.keys(changes).length) {
        unconfirmedChanges.current = null;
        if (previousChanges && matchesProfileChanges(currentProfile, previousChanges)) {
          savedDialogRef.current.showModal();
        } else {
          savePending.current = false;
          goBack();
        }
        return;
      }

      try {
        onUpdate(await updateProfile(changes));
      } catch (cause) {
        if (isAxiosError(cause) && cause.response?.status === 401) return;
        if (!isSaveOutcomeUncertain(cause)) {
          setError("변경사항을 저장하지 못했어요. 입력 내용을 확인하고 다시 시도해 주세요.");
          return;
        }

        unconfirmedChanges.current = changes;
        const latestProfile = await refreshProfile();
        if (!latestProfile) return;
        if (!matchesProfileChanges(latestProfile, changes)) {
          setError("아직 저장이 확인되지 않았어요. 입력한 내용을 유지했어요. 다시 시도해 주세요.");
          return;
        }
      }

      unconfirmedChanges.current = null;
      if (isActive.current) savedDialogRef.current.showModal();
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    if (savePending.current) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const newPassword = fields.get("newPassword");
    setPasswordChanged(false);
    const passwordMessage = passwordFieldsMessage(fields);
    if (passwordMessage) {
      setPasswordError(passwordMessage);
      return;
    }
    if (newPassword !== fields.get("passwordConfirmation")) {
      setPasswordError("새 비밀번호와 비밀번호 확인이 일치하지 않아요.");
      return;
    }

    setPasswordError("");
    setSubmitting(true);
    try {
      await changePassword(fields.get("currentPassword"), newPassword);
      form.reset();
      setPasswordChanged(true);
      setIsChangingPassword(false);
    } catch (cause) {
      const response = isAxiosError(cause) ? cause.response : undefined;
      if (response?.status === 401) return;
      setPasswordError(
        response?.data?.code === "INVALID_CURRENT_PASSWORD"
          ? "현재 비밀번호를 확인해 주세요."
          : "비밀번호를 변경하지 못했어요. 다시 시도해 주세요.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className={styles.copy}>
        <h2>나를 이렇게 기억해요.</h2>
        <p>닉네임과 생일을 바꿀 수 있어요.</p>
      </div>
      {/* 브라우저 기본 말풍선 대신 아래 오류 문구로 안내한다. 닉네임 길이는 handleSubmit에서 검사한다. */}
      <form id={PROFILE_FORM_ID} className={styles.content} onSubmit={handleSubmit} noValidate>
        <fieldset className={styles.fields} disabled={isSubmitting}>
          <label className={styles.field}>
            <span className={styles.fieldHeading}>이메일</span>
            <input className={styles.input} value={profile.email ?? ""} readOnly />
          </label>
          <label className={styles.field}>
            <span className={styles.fieldHeading}>닉네임</span>
            <input className={styles.input} name="nickname" autoComplete="nickname" defaultValue={profile.nickname} required />
          </label>
          <div className={styles.birthday}>
            <BirthdayPicker
              label="내 생일"
              hint="생일은 등록 후 수정할 수 있지만 삭제할 수 없어요."
              defaultValue={profile.birthday}
              allowEmpty={!profile.birthday}
              disabled={isSubmitting}
              onChange={setBirthdaySelection}
            />
          </div>
        </fieldset>
      </form>
      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={isChangingPassword}
          disabled={isSubmitting}
          onChange={(event) => {
            setIsChangingPassword(event.target.checked);
            setPasswordError("");
            setPasswordChanged(false);
          }}
        />
        비밀번호 변경
      </label>
      {isChangingPassword && (
        <form className={styles.password} onSubmit={handlePasswordSubmit} noValidate>
          <fieldset className={styles.fields} disabled={isSubmitting}>
            {PASSWORD_INPUTS.map(([name, label, autoComplete, placeholder]) => (
              <label key={name} className={styles.field}>
                <span className={styles.fieldHeading}>{label}</span>
                <input
                  className={styles.input}
                  name={name}
                  type="password"
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  pattern={PASSWORD_PATTERN}
                  required
                />
              </label>
            ))}
          </fieldset>
          {passwordError && <p role="alert" className={styles.formError}>{passwordError}</p>}
          <button className={styles.passwordButton} type="submit" disabled={isSubmitting}>
            비밀번호 바꾸기
          </button>
        </form>
      )}
      {passwordChanged && <p role="status" className={styles.done}>비밀번호를 변경했어요.</p>}
      <div className={styles.footer}>
        {error && <p role="alert" className={styles.formError}>{error}</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} disabled={isSubmitting} onClick={goBack}>취소</button>
          <button type="submit" form={PROFILE_FORM_ID} className={styles.submit} disabled={isSubmitting}>
            {isSubmitting ? "저장 중…" : "저장하기"}
          </button>
        </div>
      </div>
      <dialog
        ref={savedDialogRef}
        className={styles.savedDialog}
        aria-labelledby="profile-saved-title"
        onCancel={(event) => event.preventDefault()}
      >
        <h2 id="profile-saved-title">프로필을 저장했어요.</h2>
        <button
          className={styles.confirm}
          type="button"
          onClick={() => {
            savedDialogRef.current.close();
            goBack();
          }}
        >
          확인
        </button>
      </dialog>
    </>
  );
}
