import { useRef, useState } from "react";
import { createPersonaMemory, memoryErrorMessage, updateMemory } from "../../api/memory/memoryApi.js";

/**
 * 기억일을 저장하고 onSaved를 부른다. memoryId가 있으면 그 기억일을 고치고(PUT), 없으면 새로 만든다(POST).
 * 화면 이동은 부르는 쪽이 정한다.
 * - isSubmitting: 저장 중인지. 버튼을 막을 때 쓴다.
 * - submitError: 실패 문구.
 */
export default function useSavePersonaMemory(personaId, memoryId, onSaved) {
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
      if (memoryId) await updateMemory(memoryId, body);
      else await createPersonaMemory(personaId, body);
      onSaved();
    } catch (error) {
      // 성공하면 화면을 떠나므로 잠금은 실패했을 때만 푼다.
      submittingRef.current = false;
      setIsSubmitting(false);
      setSubmitError(memoryErrorMessage(error));
    }
  };

  return { isSubmitting, submitError, submit };
}
