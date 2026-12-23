import assert from "node:assert/strict";
import { test } from "node:test";
import { AxiosError } from "axios";
import api from "../src/api/apiClient.js";
import {
  authErrorMessage, confirmEmailCode, requestEmailCode, signup,
} from "../src/api/auth/authApi.js";

const email = "member@example.com";
const issued = { verificationId: "request-id", expiresInSeconds: 300, resendAfterSeconds: 60 };
const confirmed = { verificationToken: "signup-token", expiresInSeconds: 1800 };

test("발급 ID와 앞자리 0을 포함한 번호로 인증하고 가입 시 인증 토큰을 보낸다", async () => {
  const requests = [];
  const responses = [issued, confirmed, null];
  api.defaults.adapter = async (config) => {
    assert.equal(config.skipAuth, true);
    assert.equal(config.headers.get("Authorization"), undefined);
    requests.push([config.method, config.url, JSON.parse(config.data)]);
    return { config, status: requests.length === 3 ? 201 : 200, data: responses.shift() };
  };
  const { verificationId } = await requestEmailCode(email);
  const verificationCode = "001234";
  const { verificationToken } = await confirmEmailCode(email, verificationId, verificationCode);
  const member = { email, password: "test-only", nickname: "마주" };
  await signup({ ...member, verificationToken });
  assert.deepEqual(requests, [
    ["post", "/auth/email-verifications", { email }],
    ["post", "/auth/email-verifications/confirm", { email, verificationId: issued.verificationId, verificationCode }],
    ["post", "/auth/signup", { ...member, verificationToken: confirmed.verificationToken }],
  ]);
});

test("식별자나 토큰이 없거나 유효 시간이 잘못된 응답은 거부한다", async () => {
  for (const data of [
    { ...issued, verificationId: "" }, { ...issued, expiresInSeconds: 0 },
    { ...issued, resendAfterSeconds: -1 },
  ]) {
    api.defaults.adapter = async (config) => ({ config, status: 200, data });
    await assert.rejects(requestEmailCode(email), /Invalid verification response/);
  }
  for (const data of [{ ...confirmed, verificationToken: "" }, { ...confirmed, expiresInSeconds: 0 }]) {
    api.defaults.adapter = async (config) => ({ config, status: 200, data });
    await assert.rejects(confirmEmailCode(email, issued.verificationId, "123456"), /Invalid confirmation response/);
  }
});

test("인증번호 만료와 가입 토큰 만료를 구분해 안내한다", () => {
  const message = (code) => authErrorMessage(
    new AxiosError("expired", undefined, {}, null, { status: 410, data: { code } }),
  );
  assert.match(message("VERIFICATION_EXPIRED"), /인증번호를 다시/);
  assert.match(message("VERIFICATION_TOKEN_EXPIRED"), /이메일을 다시 인증/);
});
