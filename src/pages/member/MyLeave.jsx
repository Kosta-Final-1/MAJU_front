import { useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { withdraw } from "../../api/member/memberApi.js";
import { clearPushTokenSafely } from "../../utils/push/pushToken.js";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import screenStyles from "../../components/common/settingsScreen.module.css";
import SettingsHeader from "../../components/persona/SettingsHeader.jsx";
import styles from "../persona/PersonaBasicInfo.module.css";
import leaveStyles from "./MyLeave.module.css";
import footerStyles from "../../components/persona/StepFooter.module.css";

/**
 * 회원 탈퇴(M_Leave). 안내 확인 체크와 비밀번호를 받은 뒤 E15 팝업으로 한 번 더 묻고 탈퇴한다.
 * 지금 서버(DELETE /api/members/me)는 비밀번호를 받지 않아서 화면에서 입력만 확인한다. 검증은 백엔드에 요청할 예정이다.
 */
export default function MyLeave() {
  const navigate = useNavigate();
  const checkId = useId();
  const passwordId = useId();
  const [isChecked, setIsChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  // 두 번 눌러도 한 번만 탈퇴 요청이 가도록 막는다.
  const busyRef = useRef(false);
  const canRequest = isChecked && password.length > 0;
  const goBack = () => slideToPage(() => navigate("/my/settings", { replace: true }), true);

  const handleRequest = (event) => {
    event.preventDefault();
    if (!canRequest) return;
    setError("");
    setIsConfirmOpen(true);
  };

  const handleWithdraw = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsBusy(true);
    setError("");
    let result;
    // 탈퇴한 뒤 이 기기로 알림이 가지 않게 알림 기기를 먼저 정리한다. 최대 5초만 기다리고, 실패해도 탈퇴는 막지 않는다.
    await clearPushTokenSafely();
    try {
      result = await withdraw();
    } catch {
      setError("회원 탈퇴에 실패했어요. 다시 시도해 주세요.");
      busyRef.current = false;
      setIsBusy(false);
      return;
    }
    if (!result.cleanupSucceeded) {
      window.alert("회원 탈퇴가 완료됐지만 로그인 정보가 남아 있을 수 있어요. 브라우저에서 이 사이트의 데이터를 삭제해 주세요.");
    }
    navigate("/start", { replace: true });
  };

  return (
    <main className={screenStyles.screen}>
      <SettingsHeader title="MAJU를 떠나시겠어요?" onBack={goBack} />
      <form className={styles.form} onSubmit={handleRequest} noValidate>
        <ul className={leaveStyles.notice}>
          <li>모든 페르소나, 대화, 기억, 나의 날이 지워지고 되돌릴 수 없어요.</li>
          <li>같은 이메일로 다시 가입해도 지운 기록은 돌아오지 않아요.</li>
        </ul>
        <label htmlFor={checkId} className={leaveStyles.check}>
          <input
            id={checkId}
            type="checkbox"
            checked={isChecked}
            onChange={(event) => setIsChecked(event.target.checked)}
          />
          데이터 처리 안내를 확인했습니다
        </label>
        <div className={leaveStyles.field}>
          <label htmlFor={passwordId} className={leaveStyles.label}>
            본인 확인 (비밀번호)
          </label>
          <input
            id={passwordId}
            type="password"
            autoComplete="current-password"
            className={leaveStyles.input}
            placeholder="비밀번호를 입력해 주세요"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <span className={leaveStyles.help}>로그인할 때 쓰는 비밀번호를 한 번 더 입력해 주세요.</span>
        </div>
        <div className={footerStyles.footer}>
          <div className={footerStyles.actions}>
            <button type="button" className={footerStyles.prevButton} onClick={goBack}>
              취소
            </button>
            <button type="submit" className={leaveStyles.leaveButton} disabled={!canRequest}>
              탈퇴 요청
            </button>
          </div>
        </div>
      </form>
      {isConfirmOpen && (
        <ConfirmDialog
          title="정말 탈퇴할까요?"
          message="모든 페르소나, 대화, 기억이 지워지고 되돌릴 수 없어요."
          confirmLabel="탈퇴하기"
          isDanger
          isBusy={isBusy}
          error={error}
          onCancel={() => setIsConfirmOpen(false)}
          onConfirm={handleWithdraw}
        />
      )}
    </main>
  );
}
