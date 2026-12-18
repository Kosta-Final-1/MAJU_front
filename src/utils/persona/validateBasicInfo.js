export const NAME_MAX_LENGTH = 30;
export const USER_CALL_NAME_MAX_LENGTH = 30;

// 이모지처럼 두 칸을 차지하는 글자도 1자로 센다. 백엔드가 이렇게 센다.
export const countCharacters = (text) => [...text].length;

/** 페르소나 기본정보(이름·호칭·관계)를 검사해서 틀린 칸만 { 칸이름: 문구 }로 돌려준다. 다 맞으면 빈 객체다. */
export const validateBasicInfo = ({ name, userCallName, relationships }) => {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedUserCallName = userCallName.trim();

  if (!trimmedName) {
    errors.name = "이름을 입력해 주세요.";
  } else if (countCharacters(trimmedName) > NAME_MAX_LENGTH) {
    errors.name = `이름은 ${NAME_MAX_LENGTH}자 이내로 입력해 주세요.`;
  }
  if (!trimmedUserCallName) {
    errors.userCallName = "호칭을 입력해 주세요.";
  } else if (countCharacters(trimmedUserCallName) > USER_CALL_NAME_MAX_LENGTH) {
    errors.userCallName = `호칭은 ${USER_CALL_NAME_MAX_LENGTH}자 이내로 입력해 주세요.`;
  }
  if (relationships.length === 0) {
    errors.relationships = "관계를 선택해 주세요.";
  }
  return errors;
};
