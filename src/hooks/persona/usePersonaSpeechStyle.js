import { useState } from "react";
import { joinSpeechStyle, splitSpeechStyle } from "../../utils/persona/speechStyleText.js";
import { addToneToDraft } from "../../utils/persona/toneSearch.js";
import { toDraftRequest } from "../../utils/persona/toDraftRequest.js";
import useDraftPersona from "./useDraftPersona.js";
import usePersonaCategories from "./usePersonaCategories.js";
import useSaveDraftStep from "./useSaveDraftStep.js";
import useSpeechStyleForm from "./useSpeechStyleForm.js";
import { useFoundTone } from "./useToneSearch.js";

// 말투는 2단계라서 저장이 끝나면 3단계(더 알려 주기)로 간다.
const NEXT_STEP = 3;

/**
 * 말투 화면에 필요한 훅들을 한데 묶는다. 선택지와 초안을 함께 불러온다.
 * 초안은 미리보기 카드(이름·관계·호칭·성격)와, 저장할 때 다른 칸을 지우지 않게 돌려보내는 데 쓴다.
 */
export default function usePersonaSpeechStyle(personaId) {
  const categoryState = usePersonaCategories();
  const formState = useSpeechStyleForm();
  // null이면 아직 초안이 오지 않은 것이다.
  const [savedDraft, setSavedDraft] = useState(null);
  const draft = useDraftPersona(personaId, (data) => {
    setSavedDraft(data);
    formState.fillForm(splitSpeechStyle(data.speechStyle));
  });
  const saveState = useSaveDraftStep(personaId, NEXT_STEP);
  // 성격은 이 화면에 칸이 없어서 초안에 더해 두고 말투와 함께 저장한다.
  const { isFinding, analysisJobId } = useFoundTone({
    personaId,
    isReady: Boolean(savedDraft),
    onFound: (found) => {
      setSavedDraft((prev) => addToneToDraft(prev, found));
      formState.addFoundStyles(found.speechStyleKeywords);
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    saveState.submit(
      toDraftRequest(savedDraft, {
        speechStyle: joinSpeechStyle(formState.form),
        ...(analysisJobId && { analysisJobId }),
      }),
    );
  };

  return { categoryState, formState, draft, savedDraft, isFinding, saveState, handleSubmit };
}
