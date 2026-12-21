import { countCharacters } from "./countCharacters.js";

// 백엔드 backgroundRules 최대 길이와 같다.
export const BACKGROUND_MAX_LENGTH = 1000;

/** 더 알려 주기 화면 입력을 검사해서 틀린 칸만 { 칸이름: 문구 }로 돌려준다. 비워 둬도 된다. */
export const validateMoreInfo = ({ backgroundRules }) => {
  const errors = {};
  if (countCharacters(backgroundRules.trim()) > BACKGROUND_MAX_LENGTH) {
    errors.backgroundRules = `${BACKGROUND_MAX_LENGTH}자 이내로 입력해 주세요.`;
  }
  return errors;
};
