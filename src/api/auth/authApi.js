import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";
import { clearAccessToken, getAccessToken, getSharedSessionId, saveAccessToken } from "../authInterceptor.js";

/**
 * 여기서 하는 작업은 auth에 관련된 작업
 * 이메일 중복확인을 요청, 로그인, 회원가입
 */

const SHARED_LOGIN_LOCK = "maju:shared-login";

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

export async function login({ id, password }, remember) {
  if (hasActiveSession()) throw new LoginSessionChangedError();
  const locks = remember ? globalThis.navigator?.locks : null;
  if (remember && !locks) throw new SharedLoginUnavailableError();

  const initialSharedSessionId = getSharedSessionId();
  // 3번째 인자는 이 요청에서만 사용하는 인자.
  // ../authInterceptor.js attachAccessToken()에서 첫번째 if에서 확인 -> 로그인 요청은 보내되, 기존 세션 토큰이 안붙게 하기 위함.
  const { data } = await apiClient.post("/auth/login", { id, password }, { skipAuth: true });
  const { accessToken, tokenType, expiresIn } = data;

  //응답 형식 검사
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
  const confirmAndSave = () => {
    // hasActiveSession() 지금 이 탭에 사용할 수 있는 세션이 있는지 확인
    // getSharedSessionId() 요청을 보내기 전과 후의 getSharedSessionId()의 값 변화가 있는지.
    if (hasActiveSession() || getSharedSessionId() !== initialSharedSessionId) {
      throw new LoginSessionChangedError();
    }
    saveAccessToken(accessToken, expiresIn, remember);
  };

  if (!remember) {
    confirmAndSave();
    return;
  }

  // 잠금을 얻은 뒤 공유 세션을 다시 확인하고 저장까지 마칩니다.
  await locks.request(SHARED_LOGIN_LOCK, { mode: "exclusive" }, confirmAndSave);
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
    case 409:
      return "이미 사용 중인 이메일입니다.";
    default:
      return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
  }
}

export async function logout() {
  const { config } = await apiClient.post("/auth/logout");
  clearAccessToken(config.majuSessionToken);
}