import assert from "node:assert/strict";
import { test } from "node:test";
import {
  confirmedSession, emptySession, expireSession, issuedSession, resetSession, retryDeadline, validToken,
} from "../src/hooks/auth/emailVerificationState.js";

const email = "member@example.com";
const issued = { verificationId: "first", expiresInSeconds: 300, resendAfterSeconds: 60 };
const confirmed = { verificationToken: "token", expiresInSeconds: 1800 };

test("재발송 성공 시 새 발급 ID와 새 발송 시점 기준의 만료 시간을 사용한다", () => {
  const first = issuedSession(email, issued, 0);
  const next = issuedSession(email, { ...issued, verificationId: "second" }, first.resendAt);
  assert.equal(first.verificationId, "first");
  assert.equal(next.verificationId, "second");
  assert.equal(next.expiresAt, 360_000);
  assert.equal(next.resendAt, 120_000);
});

test("인증번호가 만료돼도 서버가 지정한 발송 제한은 유지한다", () => {
  const session = issuedSession(email, issued, 0);
  const resendAt = retryDeadline("120", 250_000);
  assert.deepEqual(expireSession({ ...session, resendAt }), { ...emptySession, resendAt: 370_000 });
});

test("이메일 변경 시 인증 정보는 지우고 제한된 주소로 돌아온 경우에만 대기를 복원한다", () => {
  const limit = { email, until: 60_000 };
  assert.deepEqual(resetSession("other@example.com", limit, 1000), emptySession);
  assert.deepEqual(resetSession(email.toUpperCase(), limit, 1000), { ...emptySession, resendAt: 60_000 });
  assert.deepEqual(resetSession(email, limit, 60_000), emptySession);
});

test("Retry-After가 없거나 유효하지 않으면 60초 대기한다", () => {
  for (const header of [undefined, "invalid", "0", "-1", "1.5"]) {
    assert.equal(retryDeadline(header, 5000), 65_000);
  }
});

test("인증 성공 시점부터 30분 동안 인증한 이메일에만 토큰을 반환한다", () => {
  const session = confirmedSession(email, confirmed, 299_000);
  assert.equal(session.verificationId, undefined);
  assert.equal(session.resendAt, 0);
  assert.equal(validToken(session, "other@example.com", 300_000), undefined);
  assert.equal(validToken(session, email, 2_098_999), "token");
  assert.equal(validToken(session, email, 2_099_000), undefined);
  assert.deepEqual(expireSession(session), emptySession);
});
