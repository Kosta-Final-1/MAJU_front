import apiClient from "../apiClient.js";

export async function getProfile(signal) {
  const { data } = await apiClient.get("/members/me", { signal });
  if (import.meta.env.DEV) console.log(data);
  return data;
}
