// 백엔드는 고른 칩 이름들을 콤마로 이은 문자열 하나로 받는다. 불러올 때도 이 글자로 다시 나눈다.
export const CHIP_SEPARATOR = ",";

// 관계 직접 입력을 켰으면 입력한 이름을 고른 칩 뒤에 붙여 함께 보낸다. 꺼 두었으면 입력칸 글자는 보내지 않는다.
const joinRelationships = (relationships, customRelationship, isCustomRelationship) => {
  const names = isCustomRelationship ? [...relationships, customRelationship.trim()] : relationships;
  return names.join(CHIP_SEPARATOR);
};

/**
 * 기본정보 폼 값을 백엔드 요청 모양으로 바꾼다. useSaveBasicInfo에서 초안을 만들 때(POST)와 고칠 때(PATCH) 같이 쓴다.
 * 초안 PATCH는 보낸 값으로 모든 칸을 덮어쓰고, 안 보낸 칸은 비운다. 그래서 1단계 화면에 없는 말투·배경도
 * 폼에 들고 있다가 그대로 돌려보낸다. 새로 만들 때는 아직 없어서 빈 값이 간다.
 * 검사할 때 앞뒤 공백을 뺀 값으로 셌으므로 보낼 때도 공백을 빼서 기준을 맞춘다.
 */
export const toPersonaRequest = ({
  name,
  userCallName,
  relationships,
  customRelationship,
  isCustomRelationship,
  personalities,
  speechStyle,
  backgroundRules,
}) => ({
  name: name.trim(),
  userCallName: userCallName.trim(),
  relationshipDescription: joinRelationships(relationships, customRelationship, isCustomRelationship),
  personalityDescription: personalities.join(CHIP_SEPARATOR),
  speechStyle,
  backgroundRules,
});
