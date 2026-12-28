import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { imageErrorMessage } from "../../api/image/imageApi.js";
import {
  changePersonaImage,
  createPersona,
  isPersonaLimitError,
  personaErrorMessage,
  updateDraftPersona,
} from "../../api/persona/personaApi.js";
import { toPersonaRequest } from "../../utils/persona/toPersonaRequest.js";
import { rememberAnalysisJob } from "../../utils/persona/analysisJobStore.js";
import { clearAppliedTone, linkToneToDraft } from "../../utils/persona/toneSearch.js";

// 기본정보는 1단계라서 저장이 끝나면 2단계 화면으로 간다.
const NEXT_STEP = 2;

// personaId가 있으면 이미 만든 초안을 고치고, 없으면 새로 만든다. 어느 쪽이든 초안 id를 돌려준다.
// 카톡에서 찾은 말투를 적용했으면 분석 번호도 보내서, 채팅에서도 말투 요약과 자주 쓰는 표현을 쓰게 한다.
const saveBasicInfo = async (personaId, form, analysisJobId) => {
  const body = { ...toPersonaRequest(form), ...(analysisJobId && { analysisJobId }) };
  if (personaId) {
    await updateDraftPersona(personaId, body);
    return personaId;
  }
  const { personaId: createdId } = await createPersona(body);
  return createdId;
};

/**
 * 기본정보를 저장하고 다음 단계 화면에 간다. PersonaBasicInfo의 "다음" 버튼에서 쓴다.
 * 새로 만들 때는 POST, 1단계로 돌아와 고칠 때는 PATCH를 보낸다. 돌아와서 POST를 보내면 초안이 하나 더 생기기 때문이다.
 * - isSubmitting: 저장 중인지. 버튼을 막고 "저장 중…"을 보여줄 때 쓴다.
 * - submitError: 실패 문구. 버튼 위에 보여줄 때 쓴다.
 * - submit(form): 검사를 통과한 폼 값을 받아 저장한다.
 */
export default function useSaveBasicInfo(personaId, analysisJobId) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // 페르소나 한도를 넘었는지. 실패 문구 옆에 구독 관리로 가는 링크를 붙일 때 쓴다.
  const [isLimitReached, setIsLimitReached] = useState(false);
  // state는 화면을 다시 그린 뒤에야 바뀐다. 아주 빠르게 두 번 누르면 둘 다 false를 보고 두 번 저장할 수 있다.
  // ref는 바꾸는 즉시 바뀌어서 두 번째 클릭을 바로 막는다. 화면에 보여줄 값이 아니라서 ref로 둔다.
  const submittingRef = useRef(false);

  const submit = async (form) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    // 다시 누를 때 지난번 실패 문구가 남아 있지 않게 지운다.
    setSubmitError("");
    setIsLimitReached(false);

    try {
      const savedId = await saveBasicInfo(personaId, form, analysisJobId);
      // 아직 찾는 중이면 방금 만든 초안에 이어 준다. 적용한 것을 저장했으면 할 일이 끝났으니 지운다.
      if (!personaId) linkToneToDraft(savedId);
      clearAppliedTone(analysisJobId);
      // 카톡에서 찾은 말투를 적용했으면 5단계 예시 대화에서 분석 결과를 함께 쓰도록 초안 번호와 묶어 둔다.
      rememberAnalysisJob(savedId, analysisJobId);
      if (form.imageId !== form.savedImageId) {
        try {
          await changePersonaImage(savedId, form.imageId);
        } catch (imageError) {
          // 새로 만들 때는 초안이 이미 생겼다. 다시 누르면 초안이 하나 더 생기므로, 만든 초안의 1단계로 옮겨 사진만 다시 고르게 한다.
          if (personaId) throw imageError;
          navigate(`/personas/drafts/${savedId}/step/1`, {
            replace: true,
            state: { photoError: imageErrorMessage(imageError) },
          });
          return;
        }
      }
      // replace로 지금 화면을 방문 기록에서 바꿔 끼운다. 뒤로 가기로 빈 새 폼에 돌아가 초안을 또 만들지 않게 하기 위해서다.
      navigate(`/personas/drafts/${savedId}/step/${NEXT_STEP}`, { replace: true });
    } catch (error) {
      // 성공하면 화면을 떠나므로 잠금은 실패했을 때만 풀어서 다시 누를 수 있게 한다.
      submittingRef.current = false;
      setIsSubmitting(false);
      setSubmitError(personaErrorMessage(error));
      setIsLimitReached(isPersonaLimitError(error));
    }
  };

  return { isSubmitting, submitError, isLimitReached, submit };
}
