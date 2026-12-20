import apiClient from "../apiClient.js";
import { clearAccessToken } from "../authInterceptor.js";

export async function getProfile(signal) {
  const { data } = await apiClient.get("/members/me", { signal });
  if (import.meta.env.DEV) console.log(data);
  return data;
}

export async function updateProfile(changes) {
  const { data } = await apiClient.patch("/members/me", changes);
  return data;
}

export async function changePassword(currentPassword, newPassword) {
  await apiClient.patch("/members/me/password", { currentPassword, newPassword });
}

export async function withdraw() {
  const { config } = await apiClient.delete("/members/me");
  await clearAccessToken(config.majuSessionToken);
}
