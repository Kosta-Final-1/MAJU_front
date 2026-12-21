import { useEffect, useEffectEvent, useState } from "react";
import { getPersona, personaErrorMessage } from "../../api/persona/personaApi.js";

/**
 * 완성된 페르소나 하나를 불러온다. persona가 null이고 loadError가 비어 있으면 불러오는 중이다.
 * onLoad를 넘기면 받은 값으로 폼을 채울 수 있다. personaId가 없으면 부르지 않는다(관계 목록을 기다릴 때 등).
 */
export default function usePersonaDetail(personaId, onLoad = () => {}) {
  const [persona, setPersona] = useState(null);
  const [loadError, setLoadError] = useState("");
  // 다시 시도할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);
  // onLoad는 그릴 때마다 새로 만들어져서 의존성에 넣지 않으려고 Effect Event로 감싼다.
  const handleLoad = useEffectEvent(onLoad);

  useEffect(() => {
    if (!personaId) return undefined;
    const controller = new AbortController();
    getPersona(personaId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        handleLoad(data);
        setPersona(data);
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
