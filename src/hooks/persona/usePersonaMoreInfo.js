import { useState } from "react";
import { addToneToDraft } from "../../utils/persona/toneSearch.js";
import { toDraftRequest } from "../../utils/persona/toDraftRequest.js";
import useDraftPersona from "./useDraftPersona.js";
import useMoreInfoForm from "./useMoreInfoForm.js";
import useSaveDraftStep from "./useSaveDraftStep.js";
import { useFoundTone } from "./useToneSearch.js";

// 더 알려 주기는 3단계라서 저장이 끝나면 4단계(그 사람의 날)로 간다.
const NEXT_STEP = 4;

/**
 * 더 알려 주기 화면에 필요한 훅들을 한데 묶는다.
 * 초안은 제목에 넣을 이름과, 저장할 때 다른 칸을 지우지 않게 돌려보내는 데 쓴다.
 */
export default function usePersonaMoreInfo(personaId) {
  const formState = useMoreInfoForm();
  // null이면 아직 초안이 오지 않은 것이다.
  const [savedDraft, setSavedDraft] = useState(null);
  const draft = useDraftPersona(personaId, (data) => {
    setSavedDraft(data);
    formState.fillBackground(data.backgroundRules ?? "");
  });
  const saveState = useSaveDraftStep(personaId, NEXT_STEP);
  // 성격·말투는 이 화면에 칸이 없어서 초안에 더해 두고 배경 글과 함께 저장한다.
  const { analysisJobId } = useFoundTone({
    personaId,
    isReady: Boolean(savedDraft),
    onFound: (found) => setSavedDraft((prev) => addToneToDraft(prev, found)),
  });

  // 꺼내지 않을 이야기는 보낼 칸이 없어서 배경 글만 저장한다.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    saveState.submit(
      toDraftRequest(savedDraft, {
        backgroundRules: formState.form.backgroundRules.trim(),
        ...(analysisJobId && { analysisJobId }),
      }),
    );
  };

  return { formState, draft, savedDraft, saveState, handleSubmit };
}
