import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPersona, personaErrorMessage } from "../../api/persona/personaApi.js";
import { toPersonaRequest } from "../../utils/persona/toPersonaRequest.js";

// 기본정보는 1단계라서 저장이 끝나면 2단계 화면으로 간다.
const NEXT_STEP = 2;

/**
 * 기본정보로 초안을 만들고, 받은 personaId로 다음 단계 화면에 간다.
 * PersonaBasicInfo의 "다음" 버튼에서 쓴다.
 * - isSubmitting: 저장 중인지. 버튼을 막고 "저장 중…"을 보여줄 때 쓴다.
 * - submitError: 실패 문구. 버튼 위에 보여줄 때 쓴다.
 * - submit(form): 검사를 통과한 폼 값을 받아 저장한다.
 */
export default function useCreatePersona() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // state는 화면을 다시 그린 뒤에야 바뀐다. 아주 빠르게 두 번 누르면 둘 다 false를 보고 초안이 두 개 생길 수 있다.
  // ref는 바꾸는 즉시 바뀌어서 두 번째 클릭을 바로 막는다. 화면에 보여줄 값이 아니라서 ref로 둔다.
  const submittingRef = useRef(false);

  const submit = async (form) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    // 다시 누를 때 지난번 실패 문구가 남아 있지 않게 지운다.
    setSubmitError("");

    try {
      // 폼 모양을 백엔드 요청 모양으로 바꿔서 보낸다. 응답으로 새 초안의 personaId가 온다.
      const { personaId } = await createPersona(toPersonaRequest(form));
      // replace로 지금 화면을 방문 기록에서 바꿔 끼운다. 뒤로 가기로 빈 새 폼에 돌아가 초안을 또 만들지 않게 하기 위해서다.
      navigate(`/personas/drafts/${personaId}/step/${NEXT_STEP}`, { replace: true });
    } catch (error) {
      // 성공하면 화면을 떠나므로 잠금은 실패했을 때만 풀어서 다시 누를 수 있게 한다.
      submittingRef.current = false;
      setIsSubmitting(false);
      setSubmitError(personaErrorMessage(error));
    }
  };

  return { isSubmitting, submitError, submit };
}
