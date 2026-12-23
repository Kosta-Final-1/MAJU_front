import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";
import {
  clearAccessToken,
  getAccessToken,
  getSharedSessionId,
  saveAccessToken,
  SHARED_LOGIN_LOCK,
} from "../authInterceptor.js";

export function hasActiveSession() {
  return Boolean(getAccessToken());
}

const VERIFICATION_PATH = "/auth/email-verifications";

export async function requestEmailCode(email, signal) {
  const { data } = await apiClient.post(VERIFICATION_PATH, { email }, {
    skipAuth: true, signal, timeout: 30000,
  });
  if (!data?.verificationId || typeof data.verificationId !== "string" ||
      !Number.isSafeInteger(data.expiresInSeconds) || data.expiresInSeconds <= 0 ||
      !Number.isSafeInteger(data.resendAfterSeconds) || data.resendAfterSeconds < 0) {
    throw new Error("Invalid verification response");
  }
  return data;
}

export async function confirmEmailCode(email, verificationId, verificationCode, signal) {
  const { data } = await apiClient.post(
    VERIFICATION_PATH + "/confirm",
    { email, verificationId, verificationCode },
    { skipAuth: true, signal },
  );
  if (typeof data?.verificationToken !== "string" || !data.verificationToken ||
      !Number.isSafeInteger(data.expiresInSeconds) || data.expiresInSeconds <= 0) {
    throw new Error("Invalid confirmation response");
  }
  return data;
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

export async function signup({ email, password, nickname, verificationToken }) {
  const { status } = await apiClient.post(
    "/auth/signup",
    { email, password, nickname, verificationToken },
    { skipAuth: true },
  );
  if (status !== 201) throw new Error("Invalid signup response");
}

export function authErrorMessage(error) {
  if (error instanceof SharedLoginUnavailableError) {
    return "현재 브라우저에서는 로그인 상태 유지를 사용할 수 없어요. 체크를 해제하고 다시 시도해 주세요.";
  }
  if (!isAxiosError(error)) return "인증 처리 중 문제가 발생했어요. 다시 시도해 주세요.";
  switch (error.response?.data?.code) {
    case "INVALID_VERIFICATION_CODE":
      return "인증번호가 일치하지 않아요. 다시 입력해 주세요.";
    case "VERIFICATION_EXPIRED":
      return "인증번호를 다시 받아 주세요.";
    case "INVALID_VERIFICATION_TOKEN":
    case "VERIFICATION_TOKEN_EXPIRED":
      return "이메일을 다시 인증해 주세요.";
    case "VERIFICATION_RATE_LIMITED":
      return "요청이 많아요. 잠시 후 다시 시도해 주세요.";
    case "VERIFICATION_UNAVAILABLE":
      return "인증 서비스에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
  }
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
  return clearAccessToken(config);
}
