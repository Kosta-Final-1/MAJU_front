import { useEffect, useState } from "react";

/**
 * 구독 화면의 조회 API 하나를 불러온다. data가 null이면 아직 받는 중이다.
 * enabled가 false면 부르지 않는다(로그인 전·미리보기 화면).
 */
export default function useSubscriptionLoad(fetcher, errorMessage, enabled = true) {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    fetcher(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(errorMessage);
      });
    return () => controller.abort();
  }, [fetcher, errorMessage, enabled, attempt]);

  const retry = () => {
    setLoadError("");
    setData(null);
    setAttempt((value) => value + 1);
  };

  return { data, loadError, retry };
}
