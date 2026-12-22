import { useEffect } from "react";
import { syncPushToken } from "../../utils/push/pushToken.js";

/**
 * 로그인한 화면에 들어오면 이 기기를 푸시 대상으로 한 번 등록한다. 화면에는 아무것도 그리지 않는다.
 * 다시 로그인하거나 토큰이 바뀌어도 서버에 맞춰지게, 로그인할 때마다 새로 붙는 자리(RequireAuth)에 둔다.
 */
export default function PushTokenSync() {
  useEffect(() => {
    // 등록이 실패해도 화면은 그대로 쓰게 하고, 다음에 들어올 때 다시 시도한다.
    syncPushToken().catch(() => {});
  }, []);

  return null;
}
