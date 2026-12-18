import { countCharacters } from "./countCharacters.js";
import { validateCustomChip } from "./validateCustomChip.js";

export const NAME_MAX_LENGTH = 30;
export const USER_CALL_NAME_MAX_LENGTH = 30;

/**
 * 페르소나 기본정보(이름·호칭·관계)를 검사해서 틀린 칸만 { 칸이름: 문구 }로 돌려준다. 다 맞으면 빈 객체다.
 * relationshipOptionNames는 관계 목록 칩 이름이다. 직접 입력한 관계가 목록과 겹치는지 볼 때 쓴다.
 */
export const validateBasicInfo = (
  { name, userCallName, relationships, customRelationship, isCustomRelationship },
  relationshipOptionNames,
) => {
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
  // 직접 입력을 켰으면 칩을 하나도 안 골라도 관계를 고른 것으로 본다. 대신 입력칸을 검사한다.
  if (relationships.length === 0 && !isCustomRelationship) {
    errors.relationships = "관계를 선택해 주세요.";
  }
  if (isCustomRelationship) {
    const message = validateCustomChip(customRelationship, [
      ...relationshipOptionNames,
      ...relationships,
    ]);
    if (message) errors.customRelationship = message;
  }
  return errors;
};
