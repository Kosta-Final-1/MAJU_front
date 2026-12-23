import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../../api/auth/authApi.js";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { ShortcutGroup, ShortcutTile } from "../../components/common/ShortcutGrid.jsx";
import BirthdayDisplay from "../../components/member/BirthdayDisplay.jsx";
import PushSettingGroup from "../../components/push/PushSettingGroup.jsx";
import { runWithPushCleanup } from "../../utils/push/pushToken.js";
import { formatBirthdayCountdown } from "../../utils/member/formatBirthdayCountdown.js";
import { formatDaysTogether } from "../../utils/member/formatDaysTogether.js";
import {
  PAYMENT_HISTORY_PATH,
  PERSONA_PICK_PATH,
  SUBSCRIPTION_PATH,
} from "../../utils/subscription/subscriptionPlans.js";
import useMySubscription from "../../hooks/subscription/useMySubscription.js";
import styles from "./Member.module.css";

// 구독이 끝나면 고를 수 있는 페르소나 수(무료 한도)
const DEFAULT_PERSONA_LIMIT = 3;

// 계정 팝업 문구다(E11 로그아웃). 성공하면 갈 주소와 실패 문구도 함께 둔다. 탈퇴는 탈퇴 화면에서 E15로 묻는다.
const ACCOUNT_ACTIONS = {
  logout: {
    title: "로그아웃할까요?",
    message: "다시 로그인하면 대화를 이어서 할 수 있어요.",
    confirmLabel: "로그아웃",
    // 알림 기기 정리는 로그인 상태가 필요해 로그아웃보다 먼저 한다(최대 5초). 로그아웃이 실패하면 등록을 되살린다.
    request: () => runWithPushCleanup(logout),
    nextPath: "/login",
    errorMessage: "로그아웃에 실패했어요. 다시 시도해 주세요.",
  },
};

/**
 * 마이 설정(M_Profile) 본문이다. 내 요약과 숫자 띠, 바로가기 칸 묶음을 보여준다.
 * 와이어프레임의 관심사·선톡 시간대·알림 목록 칸은 범위에서 빼서 없다.
 */
export default function SettingsMenu({ profile }) {
  const { subscription, isPaid, personaLimit } = useMySubscription();
  const subscriptionDetail = !subscription ? "—" : isPaid ? subscription.productName : "무료";
  const navigate = useNavigate();
  // 지금 열린 계정 팝업 이름(logout)이다. 없으면 null.
  const [openAction, setOpenAction] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [accountError, setAccountError] = useState("");
  // 두 번 눌러도 요청이 한 번만 가도록 막는다.
  const busyRef = useRef(false);
  const action = openAction ? ACCOUNT_ACTIONS[openAction] : null;

  const openDialog = (name) => {
    setAccountError("");
    setOpenAction(name);
  };

  const handleConfirm = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsBusy(true);
    setAccountError("");
    let result;
    try {
      result = await action.request();
    } catch {
      setAccountError(action.errorMessage);
      busyRef.current = false;
      setIsBusy(false);
      return;
    }
    if (!result.cleanupSucceeded) {
      window.alert("로그아웃이 완료됐지만 로그인 정보가 남아 있을 수 있어요. 브라우저에서 이 사이트의 데이터를 삭제해 주세요.");
    }
    navigate(action.nextPath, { replace: true });
  };

  const birthday = profile.birthday ? <BirthdayDisplay birthday={profile.birthday} /> : "미 등록";

  return (
    <>
      <div className={styles.summary}>
        <span className={styles.avatar} aria-hidden="true">
          {Array.from(profile.nickname)[0]}
        </span>
        <div>
          <strong>{profile.nickname}</strong>
          <div className={styles.email}>{profile.email}</div>
        </div>
      </div>
      <dl className={styles.metrics}>
        <div>
          <dt>페르소나</dt>
          <dd>
            {profile.personaCount ?? "—"} / {personaLimit}
          </dd>
        </div>
        <div>
          <dt>내 생일</dt>
          <dd>{formatBirthdayCountdown(profile.birthday) ?? "—"}</dd>
        </div>
        <div>
          <dt>함께한 날</dt>
          <dd>{formatDaysTogether(profile.createdAt)}</dd>
        </div>
      </dl>
      <ShortcutGroup title="나의 정보" columns={2}>
        <ShortcutTile title="프로필" detail="이메일 · 비밀번호" onClick={() => navigate("/my/profile")} />
        <ShortcutTile
          title="닉네임·생일"
          detail={
            <>
              {profile.nickname} · {birthday}
            </>
          }
          onClick={() => navigate("/my/profile/edit")}
        />
      </ShortcutGroup>
      <ShortcutGroup title="나의 날" caption="페르소나들이 함께 챙겨요" columns={1}>
        <ShortcutTile title="나의 날" detail="내 생일 · 기억일 · 오래 전 / 먼 훗날" onClick={() => navigate("/my/days")} />
      </ShortcutGroup>
      {/* 구독 상태는 /subscriptions/me로 보여준다. 페르소나 선택(해지 후 고르기)은 API가 없어 "준비 중"이다. */}
      <ShortcutGroup title="구독·결제" columns={3}>
        <ShortcutTile title="구독 관리" detail={subscriptionDetail} onClick={() => navigate(SUBSCRIPTION_PATH)} />
        <ShortcutTile title="결제 내역" detail="결제·구독 내역" onClick={() => navigate(PAYMENT_HISTORY_PATH)} />
        <ShortcutTile title="페르소나 선택" detail={`사용할 ${DEFAULT_PERSONA_LIMIT}명`} onClick={() => navigate(PERSONA_PICK_PATH)} />
      </ShortcutGroup>
      <PushSettingGroup />
      <ShortcutGroup title="계정" columns={2}>
        <ShortcutTile title="로그아웃" detail="다음에 또 만나요" onClick={() => openDialog("logout")} />
        <ShortcutTile title="회원 탈퇴" detail="모든 기록 삭제" isDanger onClick={() => navigate("/my/leave")} />
      </ShortcutGroup>
      {action && (
        <ConfirmDialog
          title={action.title}
          message={action.message}
          confirmLabel={action.confirmLabel}
          isDanger={action.isDanger}
          isBusy={isBusy}
          error={accountError}
          onCancel={() => setOpenAction(null)}
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
}
