import apiClient from "../apiClient.js";

export async function getPersonaCount(signal) {
  const { data } = await apiClient.get("/personas/count", { signal });
  return Number.isSafeInteger(data?.count) && data.count >= 0 ? data.count : null;
}
