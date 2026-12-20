import { useState } from "react";
import { toggleSelection } from "../../utils/persona/toggleSelection.js";
import { validateMoreInfo } from "../../utils/persona/validateMoreInfo.js";

// avoidTopics(먼저 꺼내지 않을 이야기)는 저장할 API가 아직 없어서 화면 안에서만 들고 있는다.
const INITIAL_FORM = { backgroundRules: "", avoidTopics: [] };

/** 더 알려 주기 화면의 입력값과 에러를 관리한다. 에러는 "다음"을 한 번 누른 뒤부터 보여준다. */
export default function useMoreInfoForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [showErrors, setShowErrors] = useState(false);
  const errors = validateMoreInfo(form);

  const handleBackgroundChange = (event) => {
    setForm((prev) => ({ ...prev, backgroundRules: event.target.value }));
  };
  const toggleAvoidTopic = (item) => {
    setForm((prev) => ({ ...prev, avoidTopics: toggleSelection(prev.avoidTopics, item) }));
  };
  // 직접 입력한 이야기를 고른 칩 맨 뒤에 넣는다.
  const addAvoidTopic = (item) => {
    setForm((prev) => ({ ...prev, avoidTopics: [...prev.avoidTopics, item] }));
  };
  // 저장된 초안의 배경 글로 입력칸을 채운다. 꺼내지 않을 이야기는 저장된 것이 없어 그대로 둔다.
  const fillBackground = (backgroundRules) => {
    setForm((prev) => ({ ...prev, backgroundRules }));
  };
  const validate = () => {
    setShowErrors(true);
    return Object.keys(errors).length === 0;
  };

  return {
    form,
    errors: showErrors ? errors : {},
    handleBackgroundChange,
    toggleAvoidTopic,
    addAvoidTopic,
    fillBackground,
    validate,
  };
}
