import apiClient from "../apiClient.js";

/** 만들기 화면 첫 진입에서 관계·성격·말투 칩 목록을 한 번에 받는다. */
export async function getPersonaCategories(signal) {
  const { data } = await apiClient.get("/persona-categories", { signal });

  return data;
}

export async function createPersona(body) {
  const { data } = await apiClient.post("/personas", body);
  //응답이 이상하면 화면 이동전에 여기서 멈추게한다.
  if (!Number.isInteger(data?.personaId))
    throw new Error("Invalid persona create response");
  return data;
}

/** 새로고침하거나 이전 단계로 돌아왔을 때 저장된 초안으로 폼을 다시 채운다. */
export async function getDraftPersona(personaId, signal) {
  const { data } = await apiClient.get(`/personas/drafts/${personaId}`, {
    signal,
  });

  return data;
}

/** 초안 수정은 바뀐 칸만이 아니라 폼 전체를 보낸다.*/
export async function updateDraftPersona(personaId, body) {
  const { data } = await apiClient.patch(`/personas/drafts/${personaId}`, body);

  return data;
}
