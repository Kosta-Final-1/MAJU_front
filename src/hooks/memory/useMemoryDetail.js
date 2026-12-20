import { useEffect, useEffectEvent, useState } from "react";
import { getMemory, memoryErrorMessage } from "../../api/memory/memoryApi.js";

/**
 * 기억일 하나를 불러와 onLoad로 넘긴다. memoryId가 없으면 아무것도 하지 않는다(새로 등록할 때).
 * - memory: 받은 내용. null이면 아직 안 왔다.
 * - loadError: 실패 문구. retry()로 다시 불러온다.
 */
export default function useMemoryDetail(memoryId, onLoad = () => {}) {
  const [memory, setMemory] = useState(null);
  const [loadError, setLoadError] = useState("");
  // 다시 시도할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);
  // onLoad는 그릴 때마다 새로 만들어져서 의존성에 넣지 않으려고 Effect Event로 감싼다.
  const handleLoad = useEffectEvent(onLoad);

  useEffect(() => {
    if (!memoryId) return undefined;
    const controller = new AbortController();
    getMemory(memoryId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        handleLoad(data);
        setMemory(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(memoryErrorMessage(error));
      });
    return () => controller.abort();
  }, [memoryId, attempt]);

  const retry = () => {
    setLoadError("");
    setAttempt((value) => value + 1);
  };
  return { memory, loadError, retry };
}
