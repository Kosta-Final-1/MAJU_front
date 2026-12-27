import apiClient from "../apiClient.js";

const PASSWORD_RESET_PATH = "/auth/password-resets";

// 가입하지 않은 이메일이어도 서버는 똑같이 응답한다. 메일은 가입한 이메일에만 간다.
export async function requestPasswordResetCode(email) {
  const { data } = await apiClient.post(PASSWORD_RESET_PATH, { email }, {
    skipAuth: true, timeout: 30000,
  });
  if (!data?.verificationId || typeof data.verificationId !== "string" ||
      !Number.isSafeInteger(data.expiresInSeconds) || data.expiresInSeconds <= 0 ||
      !Number.isSafeInteger(data.resendAfterSeconds) || data.resendAfterSeconds < 0) {
    throw new Error("Invalid password reset response");
  }
  return data;
}

// 인증번호 확인과 비밀번호 변경을 한 번에 한다. 성공하면 모든 기기의 로그인이 풀린다.
export async function resetPassword({ email, verificationId, verificationCode, newPassword }) {
  await apiClient.post(
    PASSWORD_RESET_PATH + "/confirm",
    { email, verificationId, verificationCode, newPassword },
    { skipAuth: true },
  );
}
