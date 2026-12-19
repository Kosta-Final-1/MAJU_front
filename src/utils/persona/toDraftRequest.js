/**
 * 불러온 초안에 이 단계에서 바꾼 칸(changes)만 덮어써서 초안 PATCH 요청 모양으로 만든다. 2단계부터 쓴다.
 * 초안 PATCH는 안 보낸 칸을 비우므로, 이 단계에서 고치지 않는 칸도 받은 값 그대로 돌려보낸다.
 * 비워 둔 칸은 null로 올 수 있어서 빈 값으로 바꾼다.
 */
export const toDraftRequest = (draft, changes) => ({
  name: draft.name ?? "",
  userCallName: draft.userCallName ?? "",
  relationshipDescription: draft.relationshipDescription ?? "",
  personalityDescription: draft.personalityDescription ?? "",
  speechStyle: draft.speechStyle ?? "",
  backgroundRules: draft.backgroundRules ?? "",
  ...changes,
});
