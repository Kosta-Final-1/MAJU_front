import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { personaErrorMessage, updatePersona } from "../../api/persona/personaApi.js";
import { clearAppliedTone } from "../../utils/persona/toneSearch.js";

/**
 * 페르소나 설정 화면에서 바꾼 칸만 PATCH로 저장하고 설정 홈으로 돌아간다.
 * 완성된 페르소나 PATCH는 보낸 칸만 바꿔서, 초안처럼 다른 칸을 함께 돌려보낼 필요가 없다.
 */
export default function useSavePersonaSettings(personaId) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // 아주 빠르게 두 번 눌러도 한 번만 저장하도록 즉시 바뀌는 ref로 막는다.
  const submittingRef = useRef(false);

  const submit = async (changes) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      await updatePersona(personaId, changes);
      clearAppliedTone(changes.analysisJobId);
      navigate(`/personas/${personaId}/settings`, { replace: true });
    } catch (error) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setSubmitError(personaErrorMessage(error));
    }
  };

  return { isSubmitting, submitError, submit };
}
