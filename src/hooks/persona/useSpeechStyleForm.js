import { useState } from "react";
import { addChips } from "../../utils/persona/toneSearch.js";
import { toggleSelection } from "../../utils/persona/toggleSelection.js";
import { validateSpeechStyle } from "../../utils/persona/validateSpeechStyle.js";

const INITIAL_FORM = { speechStyles: [], memo: "" };

/** 말투 칩과 메모 입력값, 에러를 관리한다. 에러는 "다음"을 한 번 누른 뒤부터 보여준다. */
export default function useSpeechStyleForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [showErrors, setShowErrors] = useState(false);
  const errors = validateSpeechStyle(form);

  const toggleSpeechStyle = (item) => {
    setForm((prev) => ({ ...prev, speechStyles: toggleSelection(prev.speechStyles, item) }));
  };
  // 직접 입력한 말투를 고른 칩 맨 뒤에 넣는다.
  const addSpeechStyle = (item) => {
    setForm((prev) => ({ ...prev, speechStyles: [...prev.speechStyles, item] }));
  };
  // 카톡에서 찾은 말투를 더한다. 직접 고른 것은 남는다.
  const addFoundStyles = (names) => {
    setForm((prev) => ({ ...prev, speechStyles: addChips(prev.speechStyles, names) }));
  };
  const handleMemoChange = (event) => {
    setForm((prev) => ({ ...prev, memo: event.target.value }));
  };
  // 저장된 초안의 말투로 폼을 한 번에 바꾼다.
  const fillForm = (values) => {
    setForm(values);
  };
  const validate = () => {
    setShowErrors(true);
    return Object.keys(errors).length === 0;
  };

  return {
    form,
    errors: showErrors ? errors : {},
    toggleSpeechStyle,
    addSpeechStyle,
    addFoundStyles,
    handleMemoChange,
    fillForm,
    validate,
  };
}
