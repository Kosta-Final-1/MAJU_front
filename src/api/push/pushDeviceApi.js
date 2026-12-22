import apiClient from "../apiClient.js";

// 이 브라우저의 FCM 토큰을 내 알림 기기로 등록한다. 같은 토큰을 다시 보내도 서버가 주인만 바꿔서 행이 늘지 않는다.
export async function registerPushDevice(token) {
  await apiClient.post("/push-devices", { token });
}

// 이 브라우저를 내 알림 기기에서 뺀다. 토큰에 : 같은 특수문자가 있어 주소가 깨지지 않게 바꿔서 넣는다.
export async function unregisterPushDevice(token) {
  await apiClient.delete(`/push-devices/${encodeURIComponent(token)}`);
}
