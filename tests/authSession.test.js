import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { AxiosError } from "axios";
import api from "../src/api/apiClient.js";
import { authErrorMessage, login, LoginSessionChangedError, logout } from "../src/api/auth/authApi.js";
import { withdraw } from "../src/api/member/memberApi.js";
import {
  bindSharedSession, getAccessToken, getSharedSessionId, saveAccessToken,
  subscribeToSessionRequired,
} from "../src/api/authInterceptor.js";

const credentials = { id: "member@example.com", password: "test-only" };
const tokenData = { accessToken: "issued", tokenType: "Bearer", expiresIn: 1800 };

function storage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

function failure(config, status, code) {
  return new AxiosError("mock error", undefined, config, null, { status, data: { code } });
}

beforeEach(() => {
  globalThis.window = Object.assign(new EventTarget(), {
    location: { origin: "https://maju.test" },
    sessionStorage: storage(),
    localStorage: storage(),
  });
  api.defaults.adapter = async () => { throw new Error("Unexpected request"); };
});

test("일반 로그인은 현재 탭에만 저장하고 인증 헤더를 보호 요청에만 붙인다", async () => {
  api.defaults.adapter = async (config) => {
    assert.equal(config.headers.has("Authorization"), false);
    return { config, data: tokenData };
  };
  await login(credentials, false);
  assert.equal(getAccessToken(), "issued");
  assert.equal(getSharedSessionId(), null);
  api.defaults.adapter = async (config) => {
    assert.equal(config.headers.get("Authorization"), "Bearer issued");
    return { config };
  };
  await api.get("/members/me");
  window.sessionStorage = storage();
  assert.equal(bindSharedSession(), false);
});

test("로그인 유지 요청 두 개가 겹쳐도 서버에는 한 번만 전송한다", async () => {
  let calls = 0;
  const response = Promise.withResolvers();
  const started = Promise.withResolvers();
  api.defaults.adapter = async (config) => {
    calls++;
    started.resolve();
    await response.promise;
    return { config, data: tokenData };
  };
  const first = login(credentials, true);
  await started.promise;
  const second = login(credentials, true);
  const result = Promise.allSettled([first, second]);
  response.resolve();
  const [a, b] = await result;
  assert.equal(a.status, "fulfilled");
  assert.ok(b.reason instanceof LoginSessionChangedError);
  assert.equal(calls, 1);
  window.sessionStorage = storage();
  assert.equal(bindSharedSession(), true);
  assert.equal(getAccessToken(), "issued");
});

test("공유 세션의 중복 401은 한 번만 안내하고 새 탭에서도 거부된 토큰을 읽지 않는다", async () => {
  saveAccessToken("old", 60, true);
  let alerts = 0;
  subscribeToSessionRequired(() => alerts++);
  api.defaults.adapter = async (config) => { throw failure(config, 401); };
  await Promise.all([1, 2].map(() => assert.rejects(api.get("/members/me"), AxiosError)));
  assert.equal(alerts, 1);
  assert.equal(getAccessToken(), null);
  assert.equal(getSharedSessionId(), null);
  window.sessionStorage = storage();
  assert.equal(bindSharedSession(), false);
});

test("지연된 401이 새 공유 세션을 삭제하거나 만료 안내를 띄우지 않는다", async () => {
  saveAccessToken("before", 60, true);
  let alerts = 0;
  subscribeToSessionRequired(() => alerts++);
  api.defaults.adapter = async (config) => {
    saveAccessToken("after", 60, true);
    throw failure(config, 401);
  };
  await assert.rejects(api.get("/members/me"), AxiosError);
  assert.equal(getAccessToken(), "after");
  assert.equal(alerts, 0);
});

test("503은 기존 토큰을 유지한다", async () => {
  saveAccessToken("valid", 60, true);
  api.defaults.adapter = async (config) => { throw failure(config, 503, "AUTH_SESSION_STORE_UNAVAILABLE"); };
  await assert.rejects(api.get("/members/me"), AxiosError);
  assert.equal(getAccessToken(), "valid");
});

test("잘못된 응답은 저장하지 않고 다음 로그인을 허용한다", async () => {
  api.defaults.adapter = async (config) => ({ config, data: { ...tokenData, expiresIn: 0 } });
  await assert.rejects(login(credentials, true), /Invalid login response/);
  assert.equal(getSharedSessionId(), null);
  api.defaults.adapter = async (config) => ({ config, data: tokenData });
  await login(credentials, true);
  assert.equal(getAccessToken(), "issued");
});

test("로그인 요청의 401은 세션 만료 이벤트 없이 자격 증명 오류를 반환한다", async () => {
  let alerts = 0;
  subscribeToSessionRequired(() => alerts++);
  api.defaults.adapter = async (config) => { throw failure(config, 401, "INVALID_CREDENTIALS"); };
  await assert.rejects(login(credentials, true), AxiosError);
  assert.equal(alerts, 0);
});

for (const action of [logout, withdraw]) {
  test(action.name + " 완료 시 공유 토큰 정리가 끝나 있다", async () => {
    saveAccessToken("ending", 60, true);
    api.defaults.adapter = async (config) => ({ config, status: 204 });
    await action();
    assert.equal(getAccessToken(), null);
    assert.equal(getSharedSessionId(), null);
  });
}

test("인증 장애와 기존 로그인 및 가입 오류 문구를 구분한다", () => {
  for (const [status, code, message] of [
    [503, "LOGIN_FAILED", "로그인에 실패했습니다"],
    [503, "AUTH_SESSION_STORE_UNAVAILABLE", "인증 서버에 일시적인 문제"],
    [503, "AUTH_MEMBER_BUSY", "회원 정보를 처리하고"],
    [401, "INVALID_CREDENTIALS", "이메일 또는 비밀번호"],
    [409, "DUPLICATE_EMAIL", "이미 사용 중인 이메일"],
  ]) {
    assert.ok(authErrorMessage(failure({}, status, code)).includes(message));
  }
});
