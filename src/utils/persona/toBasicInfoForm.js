import { CHIP_SEPARATOR } from "./toPersonaRequest.js";

// "연인,친구"를 ["연인", "친구"]로 나눈다. 비었거나 null이면 고른 칩이 없는 것이라 빈 배열이다.
const splitChips = (text) =>
  text ? text.split(CHIP_SEPARATOR).map((item) => item.trim()).filter(Boolean) : [];

/**
 * 저장된 관계 이름 중 목록에 없는 첫 번째 것을 직접 입력칸으로 옮긴다. 입력칸이 하나라 하나만 옮긴다.
 * 목록에 없는 이름이 더 있으면(예: 지금은 지운 카테고리) 칩 배열에 그대로 둬서 저장할 때 지워지지 않게 한다.
 */
const splitRelationships = (text, relationshipOptions) => {
  const names = splitChips(text);
  const optionNames = relationshipOptions.map((option) => option.name);
  const customName = names.find((item) => !optionNames.includes(item)) ?? "";
  return {
    relationships: names.filter((item) => item !== customName),
    customRelationship: customName,
    isCustomRelationship: Boolean(customName),
  };
};

/**
 * 저장된 초안 응답을 기본정보 폼 모양으로 바꾼다. 1단계로 돌아왔을 때 폼을 다시 채우는 데 쓴다.
 * toPersonaRequest와 반대 방향이다. 성격처럼 비워 둘 수 있는 칸은 null로 올 수 있어서 빈 값으로 바꾼다.
 * 말투·배경은 이 화면에서 고치지 않지만, 저장할 때 지워지지 않도록 받은 값을 그대로 들고 있는다.
 * 목록에 없는 관계를 가려내야 해서 관계 목록(relationshipOptions)을 같이 받는다.
 */
export const toBasicInfoForm = (draft, relationshipOptions) => ({
  name: draft.name ?? "",
  userCallName: draft.userCallName ?? "",
  ...splitRelationships(draft.relationshipDescription, relationshipOptions),
  personalities: splitChips(draft.personalityDescription),
  speechStyle: draft.speechStyle ?? "",
  backgroundRules: draft.backgroundRules ?? "",
});
