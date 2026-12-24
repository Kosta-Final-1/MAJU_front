import assert from "node:assert/strict";
import { test } from "node:test";
import api from "../src/api/apiClient.js";
import { requestPasswordResetCode, resetPassword } from "../src/api/auth/passwordResetApi.js";

const email = "member@example.com";
const issued = { verificationId: "request-id", expiresInSeconds: 300, resendAfterSeconds: 60 };

test("받은 발급 ID와 앞자리 0을 포함한 번호로 새 비밀번호를 보낸다", async () => {
  const requests = [];
  api.defaults.adapter = async (config) => {
    assert.equal(config.skipAuth, true);
    requests.push([config.method, config.url, JSON.parse(config.data)]);
    return { config, status: requests.length === 1 ? 200 : 204, data: requests.length === 1 ? issued : "" };
  };
  const { verificationId } = await requestPasswordResetCode(email);
  const request = { email, verificationId, verificationCode: "001234", newPassword: "test1234" };
  await resetPassword(request);
  assert.deepEqual(requests, [
    ["post", "/auth/password-resets", { email }],
    ["post", "/auth/password-resets/confirm", request],
  ]);
});

test("발급 ID가 없거나 유효 시간이 잘못된 응답은 거부한다", async () => {
  for (const data of [
    { ...issued, verificationId: "" }, { ...issued, expiresInSeconds: 0 }, { ...issued, resendAfterSeconds: -1 },
  ]) {
    api.defaults.adapter = async (config) => ({ config, status: 200, data });
    await assert.rejects(requestPasswordResetCode(email), /Invalid password reset response/);
  }
});
