// 백엔드는 고른 칩 이름들을 콤마로 이은 문자열 하나로 받는다.
const CHIP_SEPARATOR = ",";

/**
 * 기본정보 폼 값을 백엔드 생성 요청 모양으로 바꾼다. useCreatePersona에서 POST를 보내기 전에 쓴다.
 * 검사할 때 앞뒤 공백을 뺀 값으로 셌으므로 보낼 때도 공백을 빼서 기준을 맞춘다.
 * 말투와 배경은 다음 단계에서 채우므로 빈 값으로 보낸다.
 */
export const toPersonaRequest = ({ name, userCallName, relationships, personalities }) => ({
  name: name.trim(),
  userCallName: userCallName.trim(),
  relationshipDescription: relationships.join(CHIP_SEPARATOR),
  personalityDescription: personalities.join(CHIP_SEPARATOR),
  speechStyle: "",
  backgroundRules: "",
});
