import { useEffect, useState } from "react";
import { ShortcutGroup, ShortcutTile } from "../common/ShortcutGrid.jsx";
import {
  PUSH_STATUS,
  getPushPermissionStatus,
  requestPushPermission,
} from "../../utils/push/pushPermission.js";
import { syncPushToken } from "../../utils/push/pushToken.js";
import IosInstallGuideDialog from "./IosInstallGuideDialog.jsx";
import { isIosBrowserTab } from "../../utils/push/iosInstall.js";

// 상태마다 칸 아래에 보여줄 문구, 차단과 미지원은 사이트가 다시 물을 수 없어 사용자가 할 일을 알려준다.
const STATUS_DETAIL = {
  [PUSH_STATUS.DEFAULT]: "눌러서 알림 켜기",
  [PUSH_STATUS.GRANTED]: "켜짐",
  [PUSH_STATUS.DENIED]: "꺼짐 · 브라우저 설정에서 허용해 주세요",
  [PUSH_STATUS.UNSUPPORTED]: "이 브라우저는 지원하지 않아요 · 크롬이나 사파리에서 열어 주세요",
};
// 아이폰 사파리 탭은 홈 화면에 추가하면 알림을 쓸수 있어, 미지원과 다르게 안내한다.
const IOS_TAB_DETAIL = "홈 화면에 추가하면 알림을 받을 수 있어요";
// 권한은 허용했는데 서버 등록이 실패한 경우다. 권한 창 없이 등록만 다시 할 수 있게 알려준다.
const REGISTER_FAILED_DETAIL = "켜짐 · 기기 등록에 실패했어요. 눌러서 다시 시도";
// 지원되는 브라우저도 잠깐 오류로 확인에 실패할 수 있어, 미지원으로 단정하지 않고 다시 확인하게 한다.
const CHECK_FAILED_DETAIL = "알림 상태를 확인하지 못했어요 · 눌러서 다시 확인";
const CHECKING_DETAIL = "확인 중";

/** 마이 설정의 "알림" 칸이다. 사용자가 눌렀을 때만 알림 권한을 묻는다. */
export default function PushSettingGroup() {
  // 화면이 열릴 때 확인한 권한 상태다. 확인 전에는 null.
  const [status, setStatus] = useState(null);
  const [isRequesting, setIsRequesting] = useState(false);
  // 아이폰 홈 화면 추가 안내 창이 열려 있는지
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  // 권한은 허용했는데 서버 등록이 실패했는지다. 권한 상태와 따로 두어야 다시 시도할 수 있다.
  const [isRegisterFailed, setIsRegisterFailed] = useState(false);
  // 권한 상태 확인 자체가 실패했는지다. "확인 중"에 멈추지 않고 다시 확인할 수 있게 한다.
  const [isCheckFailed, setIsCheckFailed] = useState(false);
  // 아이폰 사파리 탭에서 푸시를 못 쓰는 경우, 이때는 눌렀을 때 권한 대신 안내 창을 연다.
  const isIosTab = status === PUSH_STATUS.UNSUPPORTED && isIosBrowserTab();

  useEffect(() => {
    // 확인이 끝나기 전에 화면을 떠나면 상태를 바꾸지 않는다.
    let isActive = true;
    getPushPermissionStatus().then(
      (nextStatus) => {
        if (isActive) setStatus(nextStatus);
      },
      () => {
        if (isActive) setIsCheckFailed(true);
      },
    );
    return () => {
      isActive = false;
    };
  }, []);

  // 확인에 실패했던 상태를 다시 확인한다. 사용자가 칸을 눌렀을 때만 부른다.
  const recheckStatus = async () => {
    try {
      setStatus(await getPushPermissionStatus());
      setIsCheckFailed(false);
    } catch {
      setIsCheckFailed(true);
    }
  };

  // 이 기기를 서버에 등록하고, 실패하면 화면에 알려 다시 누를 수 있게 한다.
  const registerDevice = async () => {
    try {
      const isRegistered = await syncPushToken();
      setIsRegisterFailed(!isRegistered);
      // 등록하지 않고 끝났으면(예: 그사이 브라우저에서 권한을 끔) 화면의 권한 상태가 실제와 다를 수 있어 다시 확인한다.
      if (!isRegistered) await recheckStatus();
    } catch {
      setIsRegisterFailed(true);
    }
  };

  const handleClick = async () => {
    if (isIosTab) {
      setIsGuideOpen(true);
      return;
    }
    if (isRequesting) return;
    if (isCheckFailed) {
      setIsRequesting(true);
      await recheckStatus();
      setIsRequesting(false);
      return;
    }
    // 이미 허용한 상태에서 등록만 실패했으면, 권한 창 없이 등록만 다시 한다.
    const canRetryRegister = status === PUSH_STATUS.GRANTED && isRegisterFailed;
    // 이미 답한 권한(허용·차단)은 브라우저가 다시 묻지 않으므로, 아직 안 물어본 상태에서만 요청한다.
    if (status !== PUSH_STATUS.DEFAULT && !canRetryRegister) return;
    setIsRequesting(true);
    try {
      if (canRetryRegister) {
        await registerDevice();
        return;
      }
      const nextStatus = await requestPushPermission();
      setStatus(nextStatus);
      // 방금 허용하면 바로 이 기기를 서버에 등록한다.
      if (nextStatus === PUSH_STATUS.GRANTED) await registerDevice();
    } catch {
      // 권한 창을 못 띄우면 상태를 그대로 두어 다시 누를 수 있게 한다.
    } finally {
      setIsRequesting(false);
    }
  };

  const getDetail = () => {
    if (isIosTab) return IOS_TAB_DETAIL;
    if (isCheckFailed) return CHECK_FAILED_DETAIL;
    if (!status) return CHECKING_DETAIL;
    if (status === PUSH_STATUS.GRANTED && isRegisterFailed) return REGISTER_FAILED_DETAIL;
    return STATUS_DETAIL[status];
  };

  return (
    <ShortcutGroup title="알림" caption="기념일에 페르소나가 먼저 연락해요" columns={1}>
      <ShortcutTile
        title="푸시 알림"
        detail={getDetail()}
        onClick={handleClick}
        disabled={isRequesting}
      />
      {isGuideOpen && <IosInstallGuideDialog onClose={() => setIsGuideOpen(false)} />}
    </ShortcutGroup>
  );
}
