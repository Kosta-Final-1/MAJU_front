import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { activateDraftPersona, isPersonaLimitError, personaErrorMessage } from "../../api/persona/personaApi.js";
import { moveToneToSettings } from "../../utils/persona/toneSearch.js";

/**
 * 초안을 최종 저장하고 생성 완료 화면으로 간다. "저장하고 마주하기" 버튼에서 쓴다.
 * 저장한 뒤에는 초안 주소로 돌아갈 수 없어서(이제 초안이 아님) replace로 이동한다.
 */
export default function useActivateDraft(personaId) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // 페르소나 한도를 넘었는지. 실패 문구 옆에 구독 관리로 가는 링크를 붙일 때 쓴다.
  const [isLimitReached, setIsLimitReached] = useState(false);
  // 아주 빠르게 두 번 눌러도 한 번만 저장하도록 즉시 바뀌는 ref로 막는다.
  const submittingRef = useRef(false);

  const submit = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError("");
    setIsLimitReached(false);
    try {
      await activateDraftPersona(personaId);
      moveToneToSettings(personaId); // 아직 찾는 중이면 끝난 뒤 설정 화면에 채운다
      navigate(`/personas/${personaId}/created`, { replace: true });
    } catch (error) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setSubmitError(personaErrorMessage(error));
      setIsLimitReached(isPersonaLimitError(error));
    }
  };

  return { isSubmitting, submitError, isLimitReached, submit };
}
