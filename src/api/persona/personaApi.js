import apiClient from "../apiClient.js";

export async function getPersonaCount(signal) {
  const { data } = await apiClient.get("/personas/count", { signal });
  return Number.isSafeInteger(data?.count) && data.count >= 0
    ? data.count
    : null;
}

//기억의 personaIds(번호)를 화면에 보여줄 이름으로 바꾸기 위해 페르소나 목록을 조회함
export async function getPersonas(signal) {
  const { data } = await apiClient.get("/personas", { signal });
  return Array.isArray(data) ? data : null;
}
