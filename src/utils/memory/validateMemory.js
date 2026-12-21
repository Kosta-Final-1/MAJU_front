import { countCharacters } from "../persona/countCharacters.js";
import { MEMORY_CONTENT_MAX_LENGTH, MEMORY_TITLE_MAX_LENGTH } from "./memoryOptions.js";

/** 기억일 폼을 검사해서 틀린 칸만 { 칸이름: 문구 }로 돌려준다. */
export const validateMemory = ({ title, content }) => {
  const errors = {};
  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    errors.title = "기억일 이름을 입력해 주세요.";
  } else if (countCharacters(trimmedTitle) > MEMORY_TITLE_MAX_LENGTH) {
    errors.title = `${MEMORY_TITLE_MAX_LENGTH}자 이내로 입력해 주세요.`;
  }
  if (countCharacters(content.trim()) > MEMORY_CONTENT_MAX_LENGTH) {
    errors.content = `${MEMORY_CONTENT_MAX_LENGTH}자 이내로 입력해 주세요.`;
  }
  return errors;
};
