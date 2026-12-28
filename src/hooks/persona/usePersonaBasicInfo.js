import { toBasicInfoForm } from "../../utils/persona/toBasicInfoForm.js";
import useBasicInfoForm from "./useBasicInfoForm.js";
import useDraftPersona from "./useDraftPersona.js";
import usePersonaCategories from "./usePersonaCategories.js";
import useSaveBasicInfo from "./useSaveBasicInfo.js";
import { useFoundTone } from "./useToneSearch.js";

/**
 * 기본정보 화면에 필요한 훅들을 한데 묶는다. PersonaBasicInfo가 화면 그리기에만 집중하도록 뺐다.
 * 선택지 불러오기 → (돌아왔으면) 초안 불러오기 → 입력·검사 → 저장 순서로 이어진다.
 * speakerName은 카톡에서 고른 사람 이름이다. 새로 만들 때 이름 칸에 미리 채운다.
 */
export default function usePersonaBasicInfo(personaId, speakerName) {
  const categoryState = usePersonaCategories();
  const { categories, hasError } = categoryState;
  const relationshipOptions = categories?.relationships ?? [];
  const formState = useBasicInfoForm(
    relationshipOptions.map((option) => option.name),
    speakerName ? { name: speakerName } : undefined,
  );
  // 목록에 없는 관계를 직접 입력칸으로 옮기려면 관계 목록이 있어야 해서, 목록이 온 뒤에 초안을 불러온다.
  const draft = useDraftPersona(categories ? personaId : undefined, (data) =>
    formState.fillForm(toBasicInfoForm(data, relationshipOptions)),
  );
  // 목록을 기다리는 동안에도 초안은 아직 안 온 것이라 불러오는 중으로 본다. 목록이 실패하면 그 안내를 대신 보여준다.
  const isDraftLoading = Boolean(personaId) && !hasError && (!categories || draft.isLoading);
  // 저장된 초안이 폼에 들어온 뒤에 더해야 찾은 말투가 덮이지 않는다.
  const tone = useFoundTone({
    personaId,
    isReady: !personaId || (!isDraftLoading && !hasError && !draft.loadError),
    onFound: formState.addFoundTone,
  });
  const saveState = useSaveBasicInfo(personaId, tone.analysisJobId);

  // 검사를 통과한 값만 저장한다. 틀린 칸이 있으면 에러를 보여주고 여기서 멈춘다.
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    saveState.submit(formState.form);
  };

  return { categoryState, formState, draft, isDraftLoading, isFinding: tone.isFinding, saveState, handleSubmit };
}
