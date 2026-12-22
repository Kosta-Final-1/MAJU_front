import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onMessage } from "firebase/messaging";
import { getMessagingIfSupported } from "../../utils/push/firebaseMessaging.js";
import styles from "./PushMessageToast.module.css";
import { getAccessToken, subscribeToSession } from "../../api/authInterceptor.js";

// 토스트를 보여주는 시간. 읽을 시간은 주고 화면을 오래 가리지 않게 한다.
const TOAST_MS = 8000;

/**
 * 화면을 보고 있을 때 온 푸시를 위쪽 토스트로 보여준다.
 * 탭을 보고 있으면 브라우저가 시스템 알림을 띄우지 않아서, 직접 보여주지 않으면 알림이 조용히 사라진다.
 */
export default function PushMessageToast() {
  const navigate = useNavigate();
  // 지금 보여줄 알림(제목,본문,링크), 없으면 null
  const [message, setMessage] = useState(null);

  useEffect(() => {
    // 준비가 끝나기 전에 화면이 사라지면 등록하지 않는다.
    let isActive = true;
    // onMessage가 돌려주는 "받기 그만" 함수, 등록전에는 아무것도 안한다.
    let unsubscribe = () => {};
    let hideTimer = null;

    // 로그아웃하면 떠 있던 토스트와 숨기기 타이머를 함께 지운다. 토스트가 모든 화면에 있어 로그인 화면에 이전 알림이 남지 않게 한다.
    const stopSession = subscribeToSession(() => {
      if (getAccessToken()) return;
      clearTimeout(hideTimer);
      setMessage(null);
    });

    getMessagingIfSupported().then((messaging) => {
      if (!isActive || !messaging) return;
      // 백엔드 PushSender가 보낸 제목,본문,링크가 이 payload로 들어온다.
      unsubscribe = onMessage(messaging, (payload) => {
        // 로그인 안 된 화면에서는 보여주지 않는다. 정리를 못 한 기기에 이전 계정 알림이 뜨지 않게 한다.
        if (!getAccessToken()) return;
        setMessage({
          title: payload.notification?.title,
          body: payload.notification?.body,
          link: payload.fcmOptions?.link,
        });
        // 새 알림이 오면 이전 타이머를 지우고 처음부터 다시 센다.
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => setMessage(null), TOAST_MS);
      });
    });

    // 이 컴포넌트가 사라지면 알림 받기, 로그인 상태 구독, 타이머를 멈춘다. 안 멈추면 같은 알림이 두 번 뜰 수 있다.
    return () => {
      isActive = false;
      unsubscribe();
      stopSession();
      clearTimeout(hideTimer);
    };
  }, []);

  const handleClick = () => {
    setMessage(null);
    // 전체 주소로 이동하면 앱을 새로 불러와서, 경로만 꺼내 화면만 바꾼다.
    if (message.link) {
      const { pathname, search } = new URL(message.link);
      navigate(`${pathname}${search}`);
    }
  };

  return (
    // 화면 낭독기는 이미 있던 status 영역의 내용이 바뀔 때 읽어 준다.
    // 그래서 영역은 알림이 없을 때도 그려 두고, 안의 버튼만 알림이 오면 보여준다.
    <div role="status" className={styles.wrapper}>
      {message && (
        <button type="button" className={styles.toast} onClick={handleClick}>
          <strong className={styles.title}>{message.title}</strong>
          <span className={styles.body}>{message.body}</span>
        </button>
      )}
    </div>
  );
}
