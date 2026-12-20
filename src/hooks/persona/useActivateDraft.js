import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { activateDraftPersona, personaErrorMessage } from "../../api/persona/personaApi.js";

/**
 * 초안을 최종 저장하고 생성 완료 화면으로 간다. "저장하고 마주하기" 버튼에서 쓴다.
 * 저장한 뒤에는 초안 주소로 돌아갈 수 없어서(이제 초안이 아님) replace로 이동한다.
 */
export default function useActivateDraft(personaId) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // 아주 빠르게 두 번 눌러도 한 번만 저장하도록 즉시 바뀌는 ref로 막는다.
  const submittingRef = useRef(false);

  const submit = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      await activateDraftPersona(personaId);
      navigate(`/personas/${personaId}/created`, { replace: true });
    } catch (error) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setSubmitError(personaErrorMessage(error));
    }
  };

  return { isSubmitting, submitError, submit };
}
