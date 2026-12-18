import { CHIP_SEPARATOR } from "./toPersonaRequest.js";

// "연인,친구"를 ["연인", "친구"]로 나눈다. 비었거나 null이면 고른 칩이 없는 것이라 빈 배열이다.
const splitChips = (text) =>
  text ? text.split(CHIP_SEPARATOR).map((item) => item.trim()).filter(Boolean) : [];

/**
 * 저장된 초안 응답을 기본정보 폼 모양으로 바꾼다. 1단계로 돌아왔을 때 폼을 다시 채우는 데 쓴다.
 * toPersonaRequest와 반대 방향이다. 성격처럼 비워 둘 수 있는 칸은 null로 올 수 있어서 빈 값으로 바꾼다.
 * 말투·배경은 이 화면에서 고치지 않지만, 저장할 때 지워지지 않도록 받은 값을 그대로 들고 있는다.
 */
export const toBasicInfoForm = (draft) => ({
  name: draft.name ?? "",
  userCallName: draft.userCallName ?? "",
  relationships: splitChips(draft.relationshipDescription),
  personalities: splitChips(draft.personalityDescription),
  speechStyle: draft.speechStyle ?? "",
  backgroundRules: draft.backgroundRules ?? "",
});
