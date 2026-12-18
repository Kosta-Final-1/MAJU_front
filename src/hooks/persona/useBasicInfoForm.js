import { useState } from "react";
import { toggleSelection } from "../../utils/persona/toggleSelection.js";
import { validateBasicInfo } from "../../utils/persona/validateBasicInfo.js";

// 말투·배경은 1단계 화면에 칸이 없다. 초안 PATCH가 모든 칸을 덮어써서, 불러온 값을 지우지 않도록 함께 들고 있는다.
const INITIAL_FORM = {
  name: "",
  userCallName: "",
  relationships: [],
  personalities: [],
  speechStyle: "",
  backgroundRules: "",
};

/** 페르소나 기본정보(이름·호칭·관계·성격) 입력값과 에러를 관리한다. 에러는 "다음"을 한 번 누른 뒤부터 보여준다. */
export default function useBasicInfoForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [showErrors, setShowErrors] = useState(false);
  // 에러는 state로 두지 않고 현재 값에서 바로 계산한다.
  const errors = validateBasicInfo(form);

  // 입력칸의 name 속성으로 어느 칸인지 구분해서 그 값만 바꾼다.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleRelationship = (item) => {
    setForm((prev) => ({ ...prev, relationships: toggleSelection(prev.relationships, item) }));
  };
  const togglePersonality = (item) => {
    setForm((prev) => ({ ...prev, personalities: toggleSelection(prev.personalities, item) }));
  };

  // 직접 입력한 성격을 고른 칩 맨 뒤에 넣는다. 목록 칩과 같은 배열이라 저장·복원을 따로 할 필요가 없다.
  const addPersonality = (item) => {
    setForm((prev) => ({ ...prev, personalities: [...prev.personalities, item] }));
  };

  // 1단계로 돌아왔을 때 저장된 초안 값으로 폼 전체를 한 번에 바꾼다.
  const fillForm = (values) => {
    setForm(values);
  };

  // 에러 표시를 켜고, 통과했는지 돌려준다.
  const validate = () => {
    setShowErrors(true);
    return Object.keys(errors).length === 0;
  };

  return {
    form,
    errors: showErrors ? errors : {},
    handleChange,
    toggleRelationship,
    togglePersonality,
    addPersonality,
    fillForm,
    validate,
  };
}
