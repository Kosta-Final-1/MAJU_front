import { useEffect, useState } from "react";
import { getPersonaCategories } from "../../api/persona/personaApi.js";

/** 만들기 화면에서 고를 관계·성격·말투 선택지를 불러온다. 실패하면 다시 시도할 수 있다. */
export default function usePersonaCategories() {
  // null이면 아직 불러오는 중이다.
  const [categories, setCategories] = useState(null);
  const [hasError, setHasError] = useState(false);
  // 다시 시도할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // 화면을 떠나면 아직 오지 않은 요청을 취소하려고 만든다.
    const controller = new AbortController();

    getPersonaCategories(controller.signal)
      .then((data) => {
        // 이미 화면을 떠났으면 상태를 바꾸지 않는다.
        if (!controller.signal.aborted) {
          setCategories(data);
          setHasError(false);
        }
      })
      // 401은 apiClient가 세션 만료 화면으로 보내 주므로 여기서는 실패 표시만 한다.
      .catch(() => {
        if (controller.signal.aborted) return;
        setHasError(true);
      });

    return () => controller.abort();
  }, [attempt]);

  // 다시 시도: 에러를 지우고 attempt를 1 올린다.
  const retry = () => {
    setHasError(false);
    setAttempt((value) => value + 1);
  };
  return { categories, hasError, retry };
}
