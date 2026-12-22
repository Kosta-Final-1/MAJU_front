import { initializeApp } from "firebase/app";
import { getMessaging, isSupported } from "firebase/messaging";

// Firebase 웹 앱 설정이다. 값은 코드에 박지 않고 .env(VITE_FIREBASE_*)에서 읽는다.
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// 푸시 토큰을 받을 때 쓰는 웹 푸시 공개 키다.
export const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

// 설정 값이 하나라도 빠지면 getMessaging이 오류를 내서, 7개가 모두 있을 때만 푸시를 쓴다.
const hasFullConfig = Object.values(firebaseConfig).every(Boolean) && Boolean(VAPID_KEY);

// 설정 값이 없는 환경(값을 안 넣은 팀원 컴퓨터)에서는 앱을 켜지 않아, 오류 없이 푸시만 꺼진다.
// 파일이 처음 불릴 때 한 번만 실행되어, 같은 앱을 두 번 초기화하는 오류도 생기지 않는다.
const app = hasFullConfig ? initializeApp(firebaseConfig) : null;

// 푸시를 쓸 수 있으면 메시징 객체를, 못 쓰면 null을 돌려준다.
export async function getMessagingIfSupported() {
  // 설정 값이 없으면 푸시를 쓰지 않는다.
  if (!app) {
    return null;
  }

  // 홈 화면에 추가하지 않은 아이폰 사파리, http 주소처럼 푸시를 못 쓰는 브라우저에서는
  // getMessaging을 부르면 오류가 나서, 먼저 지원 여부를 확인한다.
  if (!(await isSupported())) {
    return null;
  }

  return getMessaging(app);
}
