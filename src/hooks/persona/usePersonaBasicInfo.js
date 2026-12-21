import { joinSpeechStyle } from "../../utils/persona/speechStyleText.js";
import { toBasicInfoForm } from "../../utils/persona/toBasicInfoForm.js";
import useBasicInfoForm from "./useBasicInfoForm.js";
import useDraftPersona from "./useDraftPersona.js";
import usePersonaCategories from "./usePersonaCategories.js";
import useSaveBasicInfo from "./useSaveBasicInfo.js";

// 카톡 분석에서 찾은 내용을 1단계 폼 모양으로 바꾼다. 말투는 1단계에 칸이 없어서 함께 들고 있다가 저장하면 2단계 칩으로 보인다.
const toImportedForm = ({ name, personalities, speechStyles }) => ({
  name: name ?? "",
  personalities: personalities ?? [],
  speechStyle: joinSpeechStyle({ speechStyles: speechStyles ?? [], memo: "" }),
});

/**
 * 기본정보 화면에 필요한 훅들을 한데 묶는다. PersonaBasicInfo가 화면 그리기에만 집중하도록 뺐다.
 * 선택지 불러오기 → (돌아왔으면) 초안 불러오기 → 입력·검사 → 저장 순서로 이어진다.
 */
export default function usePersonaBasicInfo(personaId, kakaoImport) {
  const categoryState = usePersonaCategories();
  const { categories, hasError } = categoryState;
  const relationshipOptions = categories?.relationships ?? [];
  const formState = useBasicInfoForm(
    relationshipOptions.map((option) => option.name),
    kakaoImport && toImportedForm(kakaoImport),
  );
  // 목록에 없는 관계를 직접 입력칸으로 옮기려면 관계 목록이 있어야 해서, 목록이 온 뒤에 초안을 불러온다.
  const draft = useDraftPersona(categories ? personaId : undefined, (data) =>
    formState.fillForm(toBasicInfoForm(data, relationshipOptions)),
  );
  // 목록을 기다리는 동안에도 초안은 아직 안 온 것이라 불러오는 중으로 본다. 목록이 실패하면 그 안내를 대신 보여준다.
  const isDraftLoading = Boolean(personaId) && !hasError && (!categories || draft.isLoading);
  const saveState = useSaveBasicInfo(personaId, kakaoImport?.analysisJobId);

  // 검사를 통과한 값만 저장한다. 틀린 칸이 있으면 에러를 보여주고 여기서 멈춘다.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    saveState.submit(formState.form);
  };

  return { categoryState, formState, draft, isDraftLoading, saveState, handleSubmit };
}
