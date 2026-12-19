import { countCharacters } from "./countCharacters.js";

export const SPEECH_MEMO_MAX_LENGTH = 100;

/** 말투 화면 입력을 검사해서 틀린 칸만 { 칸이름: 문구 }로 돌려준다. 말투 칩은 안 골라도 된다. */
export const validateSpeechStyle = ({ memo }) => {
  const errors = {};
  if (countCharacters(memo.trim()) > SPEECH_MEMO_MAX_LENGTH) {
    errors.memo = `${SPEECH_MEMO_MAX_LENGTH}자 이내로 입력해 주세요.`;
  }
  return errors;
};
