import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { personaErrorMessage, updateDraftPersona } from "../../api/persona/personaApi.js";
import { rememberAnalysisJob } from "../../utils/persona/analysisJobStore.js";
import { clearAppliedTone } from "../../utils/persona/toneSearch.js";

/**
 * 이미 만든 초안을 PATCH로 저장하고 nextStep 단계 화면으로 간다. 2단계부터 쓴다(1단계는 초안을 새로 만들 수도 있어서 따로 있다).
 * - isSubmitting: 저장 중인지. 버튼을 막고 "저장 중…"을 보여줄 때 쓴다.
 * - submitError: 실패 문구.
 * - submit(body): 완성된 요청 본문을 받아 저장한다.
 */
export default function useSaveDraftStep(personaId, nextStep) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // 아주 빠르게 두 번 눌러도 한 번만 저장하도록 즉시 바뀌는 ref로 막는다.
  const submittingRef = useRef(false);

  const submit = async (body) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError("");

    try {
      await updateDraftPersona(personaId, body);
      // 카톡에서 찾은 말투를 함께 저장했으면 예시 대화에서 쓰도록 적어 두고, 적용은 끝난 것으로 본다.
      rememberAnalysisJob(personaId, body.analysisJobId);
      clearAppliedTone(body.analysisJobId);
      // replace로 바꿔 끼워서 만들기 단계 전체가 방문 기록 한 칸만 쓴다. 단계 사이 이동은 "이전/다음" 버튼으로 한다.
      navigate(`/personas/drafts/${personaId}/step/${nextStep}`, { replace: true });
    } catch (error) {
      // 성공하면 화면을 떠나므로 잠금은 실패했을 때만 푼다.
      submittingRef.current = false;
      setIsSubmitting(false);
      setSubmitError(personaErrorMessage(error));
    }
  };

  return { isSubmitting, submitError, submit };
}
