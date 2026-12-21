import { useEffect, useState } from "react";

/**
 * 기억일 목록을 불러온다. load(key, signal)는 목록 API 함수다. key가 바뀌거나 retry()를 부르면 다시 받는다.
 * memories가 null이면 아직 불러오는 중이다. retry()는 실패했을 때나 지운 뒤 목록을 새로 받을 때 쓴다.
 */
export default function useMemoryList(key, load) {
  const [memories, setMemories] = useState(null);
  const [hasError, setHasError] = useState(false);
  // 다시 시도할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load(key, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setMemories(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });
    return () => controller.abort();
  }, [key, load, attempt]);

  const retry = () => {
    setHasError(false);
    setAttempt((value) => value + 1);
  };
  return { memories, hasError, retry };
}
