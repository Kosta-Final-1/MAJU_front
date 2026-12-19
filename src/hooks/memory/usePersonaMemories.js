import { useEffect, useState } from "react";
import { getPersonaMemories } from "../../api/memory/memoryApi.js";

/** 페르소나에 붙은 기억일 목록을 불러온다. null이면 아직 불러오는 중이다. retry()는 실패했을 때나 지운 뒤 목록을 새로 받을 때 쓴다. */
export default function usePersonaMemories(personaId) {
  const [memories, setMemories] = useState(null);
  const [hasError, setHasError] = useState(false);
  // 다시 시도할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getPersonaMemories(personaId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setMemories(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });
    return () => controller.abort();
  }, [personaId, attempt]);

  const retry = () => {
    setHasError(false);
    setAttempt((value) => value + 1);
  };
  return { memories, hasError, retry };
}
