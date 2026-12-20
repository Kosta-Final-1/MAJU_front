import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";
import {
  clearAccessToken,
  getAccessToken,
  getSharedSessionId,
  saveAccessToken,
  SHARED_LOGIN_LOCK,
} from "../authInterceptor.js";

/**
 * 여기서 하는 작업은 auth에 관련된 작업
 * 이메일 중복확인을 요청, 로그인, 회원가입
 */

export function hasActiveSession() {
  return Boolean(getAccessToken());
}

export async function checkEmailAvailability(email) {
  const { data } = await apiClient.post("/auth/email-availability", { email }, { skipAuth: true });
  if (typeof data?.available !== "boolean") throw new Error("Invalid email availability response");
  return data.available;
}

// customError
export class LoginSessionChangedError extends Error {}

class SharedLoginUnavailableError extends Error {}

function validateLoginResponse(data) {
  const { accessToken, tokenType, expiresIn } = data ?? {};
  if (
    typeof accessToken !== "string" ||
    !accessToken.trim() ||
    typeof tokenType !== "string" ||
    tokenType.toLowerCase() !== "bearer" ||
    !Number.isFinite(expiresIn) ||
    expiresIn <= 0
  ) {
    throw new Error("Invalid login response");
  }
}

export async function login({ id, password }, remember) {
  const initialSharedSessionId = getSharedSessionId();
  const checkSession = () => {
    if (hasActiveSession() || getSharedSessionId() !== initialSharedSessionId) {
      throw new LoginSessionChangedError();
    }
  };

  const performLogin = async () => {
    checkSession();
    const { data } = await apiClient.post("/auth/login", { id, password }, { skipAuth: true });
    validateLoginResponse(data);
    checkSession();
    saveAccessToken(data.accessToken, data.expiresIn, remember);
  };

  if (!remember) return performLogin();
  const locks = globalThis.navigator?.locks;
  if (!locks) throw new SharedLoginUnavailableError();

  // 서버는 로그인마다 이전 세션을 폐기하므로 요청 전부터 저장 완료까지 잠급니다.
  return locks.request(SHARED_LOGIN_LOCK, { mode: "exclusive" }, performLogin);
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
  if (error instanceof SharedLoginUnavailableError) {
    return "현재 브라우저에서는 로그인 상태 유지를 사용할 수 없어요. 체크를 해제하고 다시 시도해 주세요.";
  }
  if (!isAxiosError(error)) return "인증 처리 중 문제가 발생했어요. 다시 시도해 주세요.";
  switch (error.response?.status) {
    case 400:
      return "입력 형식을 확인해 주세요.";
    case 401:
      return "이메일 또는 비밀번호를 확인해 주세요.";
    case 503:
      switch (error.response.data?.code) {
        case "LOGIN_FAILED":
          return "로그인에 실패했습니다. 잠시 후 다시 로그인해 주세요.";
        case "AUTH_SESSION_STORE_UNAVAILABLE":
          return "인증 서버에 일시적인 문제가 발생했어요. 잠시 후 다시 시도해 주세요.";
        case "AUTH_MEMBER_BUSY":
          return "회원 정보를 처리하고 있어요. 잠시 후 다시 시도해 주세요.";
        default:
          return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
      }
    case 409:
      return "이미 사용 중인 이메일입니다.";
    default:
      return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
  }
}

export async function logout() {
  const { config } = await apiClient.post("/auth/logout");
  await clearAccessToken(config.majuSessionToken);
}
