import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";
import { getAccessToken, getSharedSessionId, saveAccessToken } from "../authInterceptor.js";

export function hasActiveSession() {
  return Boolean(getAccessToken());
}

export async function checkEmailAvailability(email) {
  const { data } = await apiClient.post("/auth/email-availability", { email }, { skipAuth: true });
  if (typeof data?.available !== "boolean") throw new Error("Invalid email availability response");
  return data.available;
}

export class LoginSessionChangedError extends Error {}

export async function login({ id, password }, remember) {
  if (hasActiveSession()) throw new LoginSessionChangedError();
  const initialSharedSessionId = getSharedSessionId();
  const { data } = await apiClient.post("/auth/login", { id, password }, { skipAuth: true });
  const { accessToken, tokenType, expiresIn } = data;
  if (
    typeof accessToken !== "string" || !accessToken.trim() ||
    typeof tokenType !== "string" || tokenType.toLowerCase() !== "bearer" ||
    !Number.isFinite(expiresIn) || expiresIn <= 0
  ) {
    throw new Error("Invalid login response");
  }

  if (hasActiveSession() || getSharedSessionId() !== initialSharedSessionId) {
    throw new LoginSessionChangedError();
  }

  saveAccessToken(accessToken, expiresIn, remember);
}

export async function signup({ email, password, nickname }) {
  const { status } = await apiClient.post(
    "/auth/signup",
    { email, password, nickname },
    { skipAuth: true },
  );
  if (status !== 201) throw new Error("Invalid signup response");
}

export function authErrorMessage(error) {
  if (!isAxiosError(error)) return "인증 처리 중 문제가 발생했어요. 다시 시도해 주세요.";
  switch (error.response?.status) {
    case 400:
      return "입력 형식을 확인해 주세요.";
    case 401:
      return "이메일 또는 비밀번호를 확인해 주세요.";
    case 409:
      return "이미 사용 중인 이메일입니다.";
    default:
      return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
  }
}
