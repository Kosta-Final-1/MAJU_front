import { useEffect, useEffectEvent, useState } from "react";
import { previewDraftPersona, previewErrorMessage } from "../../api/persona/personaApi.js";
import { findAnalysisJob } from "../../utils/persona/analysisJobStore.js";

/**
 * 화면에 들어오면 AI 예시 대화를 한 번 만들고, regenerate(feedback)로 다시 만든다.
 * - messages: 예시 말풍선 글 배열. null이면 만드는 중이다.
 * - error: 실패 문구. 비어 있으면 실패하지 않은 것이다.
 * - onFeedbackApplied: 의견을 담아 다시 만든 요청이 성공하면 부른다. 서버가 초안도 고쳤으니 화면이 초안을 다시 불러올 때 쓴다.
 */
export default function useDraftPreview(personaId, onFeedbackApplied) {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");
  // 다시 생성할 때마다 새 객체로 바꿔서 아래 useEffect를 다시 실행한다. feedback은 그때 함께 보낼 의견이다.
  const [request, setRequest] = useState({ feedback: "" });
  const handleFeedbackApplied = useEffectEvent(() => onFeedbackApplied?.());

  useEffect(() => {
    const controller = new AbortController();
    const { feedback } = request;
    // 카톡 분석으로 시작한 초안이면 분석 결과도 함께 써서 예시 대화를 만든다.
    previewDraftPersona(personaId, controller.signal, feedback, findAnalysisJob(personaId))
      .then((data) => {
        if (controller.signal.aborted) return;
        setMessages(data);
        if (feedback) handleFeedbackApplied();
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(previewErrorMessage(cause));
      });
    return () => controller.abort();
  }, [personaId, request]);

  // 지난 결과를 지워서 "만드는 중"을 다시 보여준 뒤 새로 만든다.
  const regenerate = (feedback = "") => {
    setMessages(null);
    setError("");
    setRequest({ feedback });
  };

  const isLoading = messages === null && !error;
  return { messages, error, isLoading, regenerate };
}
