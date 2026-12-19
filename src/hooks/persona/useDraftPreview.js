import { useEffect, useState } from "react";
import { previewDraftPersona, previewErrorMessage } from "../../api/persona/personaApi.js";

/**
 * 화면에 들어오면 AI 예시 대화를 한 번 만들고, regenerate()로 다시 만든다.
 * - messages: 예시 말풍선 글 배열. null이면 만드는 중이다.
 * - error: 실패 문구. 비어 있으면 실패하지 않은 것이다.
 */
export default function useDraftPreview(personaId) {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");
  // 다시 생성할 때마다 1씩 올려서 아래 useEffect를 다시 실행한다.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    previewDraftPersona(personaId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setMessages(data);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(previewErrorMessage(cause));
      });
    return () => controller.abort();
  }, [personaId, attempt]);

  // 지난 결과를 지워서 "만드는 중"을 다시 보여준 뒤 새로 만든다.
  const regenerate = () => {
    setMessages(null);
    setError("");
    setAttempt((value) => value + 1);
  };

  const isLoading = messages === null && !error;
  return { messages, error, isLoading, regenerate };
}
