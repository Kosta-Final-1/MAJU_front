import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useState } from "react";
import { getDraftPersona, personaErrorMessage } from "../../api/persona/personaApi.js";

const HTTP_NOT_FOUND = 404;

/**
 * 주소에 personaId가 있으면 저장된 초안을 불러와 onLoad로 넘긴다. 1단계로 돌아왔을 때 폼을 다시 채우는 데 쓴다.
 * personaId가 없으면(새로 만들기) 아무것도 불러오지 않는다.
 * - isLoading: 불러오는 중인지. 폼 대신 안내 문구를 보여줄 때 쓴다.
 * - loadError: 실패 문구. 비어 있으면 실패하지 않은 것이다.
 * - isNotFound: 없는 초안이거나 내 초안이 아니라서(404) 다시 불러와도 소용없는지. "새로 만들기"를 보여줄 때 쓴다.
 * - retry(): 다시 불러온다.
 */
export default function useDraftPersona(personaId, onLoad) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  // 다시 시도할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);
  // onLoad는 화면이 다시 그려질 때마다 새로 만들어진다. 의존성에 넣으면 매번 다시 불러오므로 Effect Event로 감싼다.
  const handleLoad = useEffectEvent(onLoad);

  useEffect(() => {
    if (!personaId) return undefined;
    // 화면을 떠나면 아직 오지 않은 요청을 취소하려고 만든다.
    const controller = new AbortController();

    getDraftPersona(personaId, controller.signal)
      .then((draft) => {
        // 이미 화면을 떠났으면 상태를 바꾸지 않는다.
        if (controller.signal.aborted) return;
        handleLoad(draft);
        setIsLoaded(true);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setLoadError(personaErrorMessage(error));
        setIsNotFound(isAxiosError(error) && error.response?.status === HTTP_NOT_FOUND);
      });

    return () => controller.abort();
  }, [personaId, attempt]);

  const retry = () => {
    setLoadError("");
    setAttempt((value) => value + 1);
  };

  const isLoading = Boolean(personaId) && !isLoaded && !loadError;
  return { isLoading, loadError, isNotFound, retry };
}
