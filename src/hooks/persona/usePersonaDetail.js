import { useEffect, useState } from "react";
import { getPersona, personaErrorMessage } from "../../api/persona/personaApi.js";

/** 완성된 페르소나 하나를 불러온다. persona가 null이고 loadError가 비어 있으면 불러오는 중이다. */
export default function usePersonaDetail(personaId) {
  const [persona, setPersona] = useState(null);
  const [loadError, setLoadError] = useState("");
  // 다시 시도할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getPersona(personaId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setPersona(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(personaErrorMessage(error));
      });
    return () => controller.abort();
  }, [personaId, attempt]);

  const retry = () => {
    setLoadError("");
    setAttempt((value) => value + 1);
  };
  return { persona, loadError, retry };
}
