import { useEffect, useSyncExternalStore } from "react";
import { getAccessToken, subscribeToSession } from "../../api/authInterceptor.js";
import { syncPushToken } from "../../utils/push/pushToken.js";

// 로그인했는지만 본다. 토큰 값 자체를 보면 토큰이 갱신될 때마다 다시 등록하게 된다.
const getIsLoggedIn = () => getAccessToken() !== null;

/**
 * 로그인한 상태가 되면 이 기기를 푸시 대상으로 등록한다. 화면에는 아무것도 그리지 않는다.
 * 홈과 채팅방은 RequireAuth 밖이라, 모든 화면에 두고 로그인 상태가 바뀔 때마다 서버와 맞춘다.
 */
export default function PushTokenSync() {
  const isLoggedIn = useSyncExternalStore(subscribeToSession, getIsLoggedIn);

  useEffect(() => {
    if (!isLoggedIn) return;
    let isActive = true;
    const sync = () => {
      // 등록이 실패해도 화면은 그대로 쓰게 한다.
      syncPushToken().catch(() => {
        // 실패하면 사용자가 이 탭으로 돌아올 때 한 번 더 시도한다. 잠깐의 네트워크 오류로 등록이 빠진 채 남지 않게 한다.
        if (isActive) window.addEventListener("focus", sync, { once: true });
      });
    };
    sync();
    return () => {
      isActive = false;
      window.removeEventListener("focus", sync);
    };
  }, [isLoggedIn]);

  return null;
}
