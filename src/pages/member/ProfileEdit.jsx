import { useState } from "react";
import { isAxiosError } from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearAccessToken, getAccessToken } from "../../api/authInterceptor.js";
import { updateProfile } from "../../api/member/memberApi.js";
import styles from "./Member.module.css";

const PASSWORD_PATTERN = "[A-Za-z0-9]{4,30}";

export default function ProfileEdit({ profile, onUpdate }) {
  const { state } = useLocation();
  const [isChangingPassword, setIsChangingPassword] = useState(state?.changePassword === true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const fields = new FormData(event.currentTarget);
    const nickname = fields.get("nickname").trim();
    const nicknameLength = Array.from(nickname).length;
    if (nicknameLength < 2 || nicknameLength > 15) {
      setError("닉네임은 2~15자로 입력해 주세요.");
      return;
    }

    const changes = {};
    if (nickname !== profile.nickname) changes.nickname = nickname;
    if (isChangingPassword) {
      const newPassword = fields.get("newPassword");
      if (newPassword !== fields.get("passwordConfirmation")) {
        setError("새 비밀번호와 비밀번호 확인이 일치하지 않아요.");
        return;
      }
      changes.currentPassword = fields.get("currentPassword");
      changes.newPassword = newPassword;
    }
    if (!Object.keys(changes).length) {
      navigate("/my/profile", { replace: true });
      return;
    }

    setError("");
    setIsSubmitting(true);
    const requestToken = getAccessToken();
    try {
      const updatedProfile = await updateProfile(changes);
      if (isChangingPassword) {
        clearAccessToken(requestToken);
        navigate("/login", { replace: true, state: { fromApp: true, passwordChanged: true } });
        return;
      }
      onUpdate(updatedProfile);
      navigate("/my/profile", { replace: true });
    } catch (cause) {
      const response = isAxiosError(cause) ? cause.response : undefined;
      if (response?.status === 401) return;
      setError(response?.data?.code === "INVALID_CURRENT_PASSWORD"
        ? "현재 비밀번호를 확인해 주세요."
        : "변경사항을 저장하지 못했어요. 입력 내용을 확인하고 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset className={styles.fields} disabled={isSubmitting}>
        <div>
          <strong>이메일</strong>
          <div>{profile.email}</div>
        </div>
        <label>
          닉네임
          <input name="nickname" defaultValue={profile.nickname} required />
        </label>
        <label className={styles.toggle}>
          <input
            type="checkbox"
            checked={isChangingPassword}
            onChange={(event) => setIsChangingPassword(event.target.checked)}
          />
          비밀번호 변경
        </label>
        {isChangingPassword && (
          <>
            <p>비밀번호는 영문 또는 숫자 4~30자로 입력해 주세요.</p>
            <label>
              현재 비밀번호
              <input
                name="currentPassword" type="password" autoComplete="current-password"
                pattern={PASSWORD_PATTERN} required
              />
            </label>
            <label>
              새 비밀번호
              <input
                name="newPassword" type="password" autoComplete="new-password"
                pattern={PASSWORD_PATTERN} required
              />
            </label>
            <label>
              새 비밀번호 확인
              <input
                name="passwordConfirmation" type="password" autoComplete="new-password"
                pattern={PASSWORD_PATTERN} required
              />
            </label>
          </>
        )}
      </fieldset>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        {!isSubmitting && <Link to="/my/profile">취소</Link>}
        <button className={styles.action} type="submit" disabled={isSubmitting}>
          {isSubmitting ? "저장 중…" : "변경사항 저장"}
        </button>
      </div>
    </form>
  );
}
