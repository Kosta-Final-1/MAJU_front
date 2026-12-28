import { useState } from "react";
import { addChips, addToSpeechStyle } from "../../utils/persona/toneSearch.js";
import { toggleSelection } from "../../utils/persona/toggleSelection.js";
import { validateBasicInfo } from "../../utils/persona/validateBasicInfo.js";

// 말투·배경은 1단계 화면에 칸이 없다. 초안 PATCH가 모든 칸을 덮어써서, 불러온 값을 지우지 않도록 함께 들고 있는다.
const INITIAL_FORM = {
  name: "",
  userCallName: "",
  relationships: [],
  // 관계 "+ 직접 입력"을 켰는지와 입력칸 글자다. 목록 칩 배열과 따로 둬서, 글자를 고치는 동안 배열이 바뀌지 않게 한다.
  customRelationship: "",
  isCustomRelationship: false,
  personalities: [],
  speechStyle: "",
  backgroundRules: "",
  // 프로필 사진 번호다. savedImageId는 불러온 값이라, 둘이 다를 때만 저장할 때 사진 연결 요청을 보낸다.
  imageId: null,
  savedImageId: null,
};

/**
 * 페르소나 기본정보(이름·호칭·관계·성격) 입력값과 에러를 관리한다. 에러는 "다음"을 한 번 누른 뒤부터 보여준다.
 * relationshipOptionNames는 관계 목록 칩 이름이다. 직접 입력한 관계가 목록과 겹치는지 검사할 때 쓴다.
 * initialValues는 처음 한 번만 채울 값이다. 카톡에서 고른 사람 이름을 넘길 때 쓴다.
 */
export default function useBasicInfoForm(relationshipOptionNames, initialValues) {
  const [form, setForm] = useState(() => ({ ...INITIAL_FORM, ...initialValues }));
  const [showErrors, setShowErrors] = useState(false);
  // 에러는 state로 두지 않고 현재 값에서 바로 계산한다.
  const errors = validateBasicInfo(form, relationshipOptionNames);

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

  // 관계 "+ 직접 입력"을 켜고 끈다. 꺼도 적던 글자는 남겨서 다시 켜면 이어 쓸 수 있다.
  const toggleCustomRelationship = () => {
    setForm((prev) => ({ ...prev, isCustomRelationship: !prev.isCustomRelationship }));
  };

  // 직접 입력한 성격을 고른 칩 맨 뒤에 넣는다. 목록 칩과 같은 배열이라 저장·복원을 따로 할 필요가 없다.
  const addPersonality = (item) => {
    setForm((prev) => ({ ...prev, personalities: [...prev.personalities, item] }));
  };

  // 카톡에서 찾은 성격·말투를 더한다. 직접 고른 것은 남는다.
  const addFoundTone = ({ personalityKeywords, speechStyleKeywords }) => {
    setForm((prev) => ({
      ...prev,
      personalities: addChips(prev.personalities, personalityKeywords),
      speechStyle: addToSpeechStyle(prev.speechStyle, speechStyleKeywords),
    }));
  };

  // 사진을 올리면 받은 번호로, "사진 지우기"면 null로 바꾼다.
  const setImageId = (imageId) => {
    setForm((prev) => ({ ...prev, imageId }));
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
    toggleCustomRelationship,
    togglePersonality,
    addPersonality,
    addFoundTone,
    setImageId,
    fillForm,
    validate,
  };
}
