import { useEffect, useState } from "react";
import { ShortcutGroup, ShortcutTile } from "../common/ShortcutGrid.jsx";
import {
  PUSH_STATUS,
  getPushPermissionStatus,
  requestPushPermission,
} from "../../utils/push/pushPermission.js";
import { syncPushToken } from "../../utils/push/pushToken.js";

// 상태마다 칸 아래에 보여줄 문구, 차단과 미지원은 사이트가 다시 물을 수 없어 사용자가 할 일을 알려준다.
const STATUS_DETAIL = {
  [PUSH_STATUS.DEFAULT]: "눌러서 알림 켜기",
  [PUSH_STATUS.GRANTED]: "켜짐",
  [PUSH_STATUS.DENIED]: "꺼짐 · 브라우저 설정에서 허용해 주세요",
  [PUSH_STATUS.UNSUPPORTED]: "이 브라우저는 지원하지 않아요 · 아이폰은 홈 화면에 추가해 주세요",
};
const CHECKING_DETAIL = "확인 중";

/** 마이 설정의 "알림" 칸이다. 사용자가 눌렀을 때만 알림 권한을 묻는다. */
export default function PushSettingGroup() {
  // 화면이 열릴 때 확인한 권한 상태다. 확인 전에는 null.
  const [status, setStatus] = useState(null);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    // 확인이 끝나기 전에 화면을 떠나면 상태를 바꾸지 않는다.
    let isActive = true;
    getPushPermissionStatus().then((nextStatus) => {
      if (isActive) setStatus(nextStatus);
      // 토큰이 바뀌었거나 다른 계정으로 로그인했을 수 있어, 이미 허용된 기기는 들어올 때마다 서버에 다시 맞춘다.
      // 등록이 실패해도 화면은 그대로 두고, 다음에 들어올 때 다시 시도한다.
      if (nextStatus === PUSH_STATUS.GRANTED) syncPushToken().catch(() => {});
    });
    return () => {
      isActive = false;
    };
  }, []);

  const handleClick = async () => {
    // 이미 답한 권한(허용·차단)은 브라우저가 다시 묻지 않으므로, 아직 안 물어본 상태에서만 요청한다.
    if (status !== PUSH_STATUS.DEFAULT || isRequesting) return;
    setIsRequesting(true);
    try {
      const nextStatus = await requestPushPermission();
      setStatus(nextStatus);
      // 방금 허용하면 바로 이 기기를 서버에 등록한다. 등록이 실패해도 권한은 받았으니 화면은 "켜짐"으로 둔다.
      if (nextStatus === PUSH_STATUS.GRANTED) await syncPushToken().catch(() => {});
    } catch {
      // 권한 창을 못 띄우면 상태를 그대로 두어 다시 누를 수 있게 한다.
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <ShortcutGroup title="알림" caption="기념일에 페르소나가 먼저 연락해요" columns={1}>
      <ShortcutTile
        title="푸시 알림"
        detail={status ? STATUS_DETAIL[status] : CHECKING_DETAIL}
        onClick={handleClick}
        disabled={isRequesting}
      />
    </ShortcutGroup>
  );
}
