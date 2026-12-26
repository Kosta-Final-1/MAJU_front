import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../../api/auth/authApi.js";
import { getPersonas } from "../../api/chat/chatApi.js";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { ShortcutAddTile, ShortcutGroup, ShortcutTile } from "../../components/common/ShortcutGrid.jsx";
import SettingIcon from "../../components/common/SettingIcon.jsx";
import SlideLink from "../../components/common/SlideLink.jsx";
import BubbleScene from "../../components/scene/BubbleScene.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import PersonaManager from "../../components/member/PersonaManager.jsx";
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

// 나를 뜻하는 말풍선. 로그인(파랑)·회원가입(주황)과 다르게 크림색에 별 머리핀을 꽂았다.
const MY_BUBBLE = [{ tint: [0.93, 0.79, 0.6], prop: 2 }];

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
 * 마이페이지(M_Profile) 본문이다. 회원가입 화면처럼 말풍선과 내 이름, 나의 페르소나 관리 칸, 바로가기 묶음을 보여준다.
 * 와이어프레임의 관심사·선톡 시간대·알림 목록 칸은 범위에서 빼서 없다.
 */
export default function SettingsMenu({ profile }) {
  const { subscription, isPaid, personaLimit } = useMySubscription();
  const subscriptionDetail = !subscription ? "—" : isPaid ? subscription.productName : "무료";
  const navigate = useNavigate();
  const go = (path) => slideToPage(() => navigate(path));
  const [personas, setPersonas] = useState(null);
  // 지금 열린 계정 팝업 이름(logout)이다. 없으면 null.
  const [openAction, setOpenAction] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [accountError, setAccountError] = useState("");
  // 두 번 눌러도 요청이 한 번만 가도록 막는다.
  const busyRef = useRef(false);
  const action = openAction ? ACCOUNT_ACTIONS[openAction] : null;

  // 페르소나 목록을 못 받으면 그 줄만 빼고 나머지 설정은 그대로 쓸 수 있게 한다.
  useEffect(() => {
    const controller = new AbortController();
    getPersonas(controller.signal)
      .then((list) => {
        if (!controller.signal.aborted) setPersonas(Array.isArray(list) ? list : []);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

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

  const birthdayCountdown = formatBirthdayCountdown(profile.birthday);

  return (
    <>
      <div className={styles.me}>
        <div className={styles.scene}><BubbleScene cast={MY_BUBBLE} look={0.12} size={0.92} fit={170} /></div>
        <h2>{profile.nickname}</h2>
        <p>
          <span>함께한 지 <b>{formatDaysTogether(profile.createdAt)}</b></span>
          {birthdayCountdown && <span>생일까지 <b>{birthdayCountdown}</b></span>}
        </p>
      </div>
      {personas && <PersonaManager personas={personas} limit={personaLimit} />}
      <SlideLink to="/my/profile" className={styles.info}>
        <span>
          <strong>내 정보</strong>
          <small>{profile.email}</small>
        </span>
        <SettingIcon name="next" size={20} />
      </SlideLink>
      <ShortcutGroup title="나의 날" caption="페르소나들이 함께 챙겨요">
        <ShortcutAddTile icon="day" title="소중한 날" addLabel="나의 날 추가"
          onClick={() => go("/my/days")} onAdd={() => go("/my/days/new")} />
      </ShortcutGroup>
      {/* 구독 상태는 /subscriptions/me로 보여준다. 페르소나 선택(해지 후 고르기)은 API가 없어 "준비 중"이다. */}
      <ShortcutGroup title="구독·결제">
        <ShortcutTile icon="star" title="구독 관리" detail={subscriptionDetail} onClick={() => go(SUBSCRIPTION_PATH)} />
        <ShortcutTile icon="receipt" title="결제 내역" detail="결제·구독 내역" onClick={() => go(PAYMENT_HISTORY_PATH)} />
        <ShortcutTile icon="people" title="페르소나 선택" detail={`사용할 ${DEFAULT_PERSONA_LIMIT}명`} onClick={() => go(PERSONA_PICK_PATH)} />
      </ShortcutGroup>
      <PushSettingGroup />
      <ShortcutGroup title="계정">
        <ShortcutTile icon="logout" title="로그아웃" detail="다음에 또 만나요" onClick={() => openDialog("logout")} />
        <ShortcutTile icon="leave" title="회원 탈퇴" detail="모든 기록 삭제" isDanger onClick={() => go("/my/leave")} />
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
