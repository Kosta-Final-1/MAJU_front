import { deleteToken, getToken } from "firebase/messaging";
import { getAccessToken } from "../../api/authInterceptor.js";
import { registerPushDevice, unregisterPushDevice } from "../../api/push/pushDeviceApi.js";
import { VAPID_KEY, firebaseConfig, getMessagingIfSupported } from "./firebaseMessaging.js";

// 서비스 워커는 .env 값을 못 읽어서, 등록하는 주소 뒤에 설정 값을 붙여 넘긴다.
const SERVICE_WORKER_URL = `/firebase-messaging-sw.js?${new URLSearchParams(firebaseConfig)}`;
// 서비스 워커가 켜질 때까지 기다리는 최대 시간이다. Firebase가 기본 서비스 워커를 기다리는 시간과 같다.
const SERVICE_WORKER_READY_MS = 10000;
// 로그아웃·탈퇴 전에 푸시 정리를 기다리는 최대 시간이다. 정리 때문에 로그아웃이 오래 막히지 않게 한다.
const CLEANUP_LIMIT_MS = 5000;
// 새로 등록하기 전에 뒤에 남은 정리를 기다리는 최대 시간이다. 등록은 화면을 막지 않아 더 길게 둔다.
const PENDING_CLEANUP_LIMIT_MS = 30000;

// 정해진 시간 안에 끝나지 않으면 실패로 끝낸다. Firebase 토큰 삭제 요청에는 시간 제한이 없어서 직접 둔다.
const withTimeout = (promise, ms) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("시간 초과")), ms);
    promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });

// 방금 등록한 서비스 워커가 켜질 때까지 기다린다.
// Firebase는 기본 서비스 워커만 기다려 주고 직접 등록한 것은 기다리지 않아, 첫 등록 때 토큰 받기가 실패할 수 있다.
const waitUntilActive = (registration) => {
  if (registration.active) return Promise.resolve();
  const worker = registration.installing || registration.waiting;
  if (!worker) return Promise.reject(new Error("켜질 서비스 워커가 없음"));
  const activated = new Promise((resolve) => {
    worker.addEventListener("statechange", () => {
      if (worker.state === "activated") resolve();
    });
  });
  return withTimeout(activated, SERVICE_WORKER_READY_MS);
};

// 서비스 워커를 등록하고 이 브라우저의 FCM 토큰을 받는다. 이미 받은 토큰이 있으면 같은 값이 나온다.
const getCurrentToken = async (messaging) => {
  const registration = await navigator.serviceWorker.register(SERVICE_WORKER_URL);
  await waitUntilActive(registration);
  // getToken은 사용 중단 예정 표시가 있지만, 서버 라이브러리(firebase-admin 9.9.0)가 새 방식(FID) 발송을 아직 지원하지 않아 토큰 방식을 쓴다.
  return getToken(messaging, { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration });
};

// 아직 끝나지 않은 정리 작업이다. 시간 제한으로 기다리기를 멈춰도 정리는 뒤에서 계속 돌아서 기억해 둔다.
let pendingCleanup = Promise.resolve();

/**
 * 알림이 허용된 브라우저의 토큰을 서버에 등록한다. 토큰이 바뀌거나 다른 계정으로 로그인해도 맞춰지도록 들어올 때마다 부른다.
 * 실제로 등록했으면 true, 등록할 상황이 아니어서(미지원·권한 없음·로그아웃됨) 건너뛰었으면 false를 돌려준다.
 * 등록을 시도했다가 실패하면 오류를 던진다.
 */
export const syncPushToken = async () => {
  // 뒤에 남은 정리가 끝난 다음에 등록한다. 먼저 등록하면, 늦게 끝난 정리가 새로 받은 토큰을 폐기할 수 있다.
  // 제한 시간 안에 정리가 안 끝나면 지금은 등록하지 않고 실패로 끝낸다.
  try {
    await withTimeout(pendingCleanup, PENDING_CLEANUP_LIMIT_MS);
  } catch (error) {
    // 대신 정리가 끝나면 로그인 상태를 다시 보고 한 번 더 등록한다. PushTokenSync가 다시 붙지 않아도 등록이 빠지지 않게 한다.
    pendingCleanup.then(() => {
      if (getAccessToken()) syncPushToken().catch(() => {});
    });
    throw error;
  }
  const messaging = await getMessagingIfSupported();
  if (!messaging || Notification.permission !== "granted") return false;
  const token = await getCurrentToken(messaging);
  // 토큰을 받는 사이 로그아웃했으면 등록하지 않는다. 로그인 없이 요청하면 "세션 만료" 화면으로 넘어가기 때문이다.
  if (!getAccessToken()) return false;
  await registerPushDevice(token);
  return true;
};

// 로그아웃할 때 서버에서 이 기기를 빼고 브라우저 토큰도 폐기한다.
// 서버 삭제가 실패해도 토큰을 폐기하면 그 토큰으로는 더 이상 알림이 오지 않아, 공용 PC에서 남의 알림이 뜨지 않는다.
export const clearPushToken = async () => {
  const messaging = await getMessagingIfSupported();
  // 허용 전에 토큰을 받으려 하면 권한 창이 떠서, 허용된 경우에만 정리한다.
  if (!messaging || Notification.permission !== "granted") return;
  const token = await getCurrentToken(messaging);
  try {
    // 정리가 뒤로 밀려 그사이 로그아웃됐으면 서버 삭제는 건너뛴다. 로그인 없이 요청하면 "세션 만료" 화면으로 넘어가기 때문이다.
    // 서버에 등록이 남아도 아래에서 토큰을 폐기하므로 이 기기로는 알림이 가지 않는다.
    if (getAccessToken()) await unregisterPushDevice(token);
  } finally {
    await deleteToken(messaging);
  }
};

// 푸시 정리를 최대 5초만 기다리고, 실패하거나 시간이 지나도 오류 없이 끝낸다.
// 로그아웃·탈퇴 전에 불러도 정리 때문에 그 동작이 막히거나 멈추지 않는다.
// 5초가 지나도 정리는 뒤에서 계속되므로, 다음 등록(syncPushToken)이 기다릴 수 있게 남겨 둔다.
export const clearPushTokenSafely = () => {
  // 앞선 정리가 아직 돌고 있으면 그 뒤에 이어 붙인다. 바꿔 끼우면 앞선 정리를 놓쳐서 등록이 그 정리를 기다리지 않게 된다.
  pendingCleanup = pendingCleanup.then(clearPushToken).catch(() => {});
  return withTimeout(pendingCleanup, CLEANUP_LIMIT_MS).catch(() => {});
};

/**
 * 로그아웃·탈퇴(action) 전에 이 기기의 푸시 등록을 정리하고 action을 실행한다.
 * 정리는 로그인 상태가 필요해 먼저 하고, 최대 5초만 기다린다. 정리가 실패해도 action은 그대로 진행한다.
 * action이 실패해 로그인 상태로 남으면 지운 등록을 다시 만든다. 기다리지 않아 오류 표시가 늦어지지 않는다.
 */
export const runWithPushCleanup = async (action) => {
  await clearPushTokenSafely();
  try {
    return await action();
  } catch (error) {
    syncPushToken().catch(() => {});
    throw error;
  }
};
