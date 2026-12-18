// 백엔드는 고른 칩 이름들을 콤마로 이은 문자열 하나로 받는다. 불러올 때도 이 글자로 다시 나눈다.
export const CHIP_SEPARATOR = ",";

/**
 * 기본정보 폼 값을 1단계 칸(이름·호칭·관계·성격)만 담은 요청 모양으로 바꾼다.
 * 초안을 고칠 때(PATCH)는 이것만 보낸다. 말투·배경을 ""로 보내면 백엔드가 "비우기"로 알아듣고
 * 2단계에서 저장한 값을 지우기 때문이다. 보내지 않은 칸은 "안 바꿈"이다.
 * 검사할 때 앞뒤 공백을 뺀 값으로 셌으므로 보낼 때도 공백을 빼서 기준을 맞춘다.
 */
export const toBasicInfoRequest = ({ name, userCallName, relationships, personalities }) => ({
  name: name.trim(),
  userCallName: userCallName.trim(),
  relationshipDescription: relationships.join(CHIP_SEPARATOR),
  personalityDescription: personalities.join(CHIP_SEPARATOR),
});

/**
 * 기본정보 폼 값을 초안 생성(POST) 요청 모양으로 바꾼다. useSaveBasicInfo에서 처음 만들 때 쓴다.
 * 생성 요청은 모든 칸을 받으므로 말투와 배경은 다음 단계에서 채울 빈 값으로 보낸다.
 */
export const toPersonaRequest = (form) => ({
  ...toBasicInfoRequest(form),
  speechStyle: "",
  backgroundRules: "",
});
