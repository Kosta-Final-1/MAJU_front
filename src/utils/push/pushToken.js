import { deleteToken, getToken } from "firebase/messaging";
import { registerPushDevice, unregisterPushDevice } from "../../api/push/pushDeviceApi.js";
import { VAPID_KEY, firebaseConfig, getMessagingIfSupported } from "./firebaseMessaging.js";

// 서비스 워커는 .env 값을 못 읽어서, 등록하는 주소 뒤에 설정 값을 붙여 넘긴다.
const SERVICE_WORKER_URL = `/firebase-messaging-sw.js?${new URLSearchParams(firebaseConfig)}`;

// 서비스 워커를 등록하고 이 브라우저의 FCM 토큰을 받는다. 이미 받은 토큰이 있으면 같은 값이 나온다.
const getCurrentToken = async (messaging) => {
  const registration = await navigator.serviceWorker.register(SERVICE_WORKER_URL);
  return getToken(messaging, { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration });
};

// 알림이 허용된 브라우저의 토큰을 서버에 등록한다. 토큰이 바뀌거나 다른 계정으로 로그인해도 맞춰지도록 들어올 때마다 부른다.
export const syncPushToken = async () => {
  const messaging = await getMessagingIfSupported();
  if (!messaging || Notification.permission !== "granted") return;
  const token = await getCurrentToken(messaging);
  await registerPushDevice(token);
};

// 로그아웃할 때 서버에서 이 기기를 빼고 브라우저 토큰도 폐기한다.
// 서버 삭제가 실패해도 토큰을 폐기하면 그 토큰으로는 더 이상 알림이 오지 않아, 공용 PC에서 남의 알림이 뜨지 않는다.
export const clearPushToken = async () => {
  const messaging = await getMessagingIfSupported();
  // 허용 전에 토큰을 받으려 하면 권한 창이 떠서, 허용된 경우에만 정리한다.
  if (!messaging || Notification.permission !== "granted") return;
  const token = await getCurrentToken(messaging);
  try {
    await unregisterPushDevice(token);
  } finally {
    await deleteToken(messaging);
  }
};
