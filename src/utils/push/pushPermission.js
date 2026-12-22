import { getMessagingIfSupported } from "./firebaseMessaging.js";

// 화면에 보여줄 알림 권한 상태다. 브라우저 값(default·granted·denied)에 "푸시를 못 쓰는 환경"을 더했다.
export const PUSH_STATUS = {
  UNSUPPORTED: "unsupported",
  DEFAULT: "default",
  GRANTED: "granted",
  DENIED: "denied",
};

// 화면이 열릴 때 지금 상태를 미리 확인한다. 클릭할 때 확인하면 기다리는 사이 아이폰이 권한 창을 막을 수 있다.
export const getPushPermissionStatus = async () => {
  const messaging = await getMessagingIfSupported();
  if (!messaging || !("Notification" in window)) {
    return PUSH_STATUS.UNSUPPORTED;
  }
  return Notification.permission;
};

// 권한 창을 띄운다. 아이폰은 사용자가 누른 동작 안에서만 창을 띄우므로, 클릭 처리 함수에서 다른 await 없이 바로 부른다.
export const requestPushPermission = () => Notification.requestPermission();
