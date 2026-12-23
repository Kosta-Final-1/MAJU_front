import assert from "node:assert/strict";
import { test } from "node:test";
import {
  confirmedSession, emptySession, expireIfCurrent, expireSession, issuedSession,
  rememberDeadline, resetSession, retryDeadline, validToken,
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
  const limit = new Map();
  rememberDeadline(limit, email, 60_000, 0);
  assert.deepEqual(resetSession("other@example.com", limit, 1000), emptySession);
  assert.deepEqual(resetSession(email.toUpperCase(), limit, 1000), { ...emptySession, resendAt: 60_000 });
  assert.deepEqual(resetSession(email, limit, 60_000), emptySession);
});

test("발송 성공과 429 대기를 주소별로 유지하고 만료 항목을 정리한다", () => {
  const limits = new Map();
  const other = "other@example.com";
  rememberDeadline(limits, email, issuedSession(email, issued, 0).resendAt, 0);
  rememberDeadline(limits, other, retryDeadline("120", 1000), 1000);
  assert.equal(resetSession(email, limits, 2000).resendAt, 60_000);
  assert.equal(resetSession(other, limits, 2000).resendAt, 121_000);
  rememberDeadline(limits, other, 130_000, 60_000);
  assert.equal(limits.size, 1);
  assert.equal(resetSession(other, limits, 60_000).resendAt, 130_000);
});

test("이전 타이머가 재발송 번호나 인증 완료 안내를 덮어쓰지 않는다", () => {
  const old = issuedSession(email, issued, 0);
  const next = issuedSession(email, { ...issued, verificationId: "second" }, 0);
  const typing = { session: next, code: "012", error: "" };
  const verified = { session: confirmedSession(email, confirmed, 300_001), code: "", error: "" };
  assert.equal(expireIfCurrent(typing, old), typing);
  assert.equal(expireIfCurrent(verified, old), verified);
  const expired = expireIfCurrent(typing, next);
  assert.equal(expired.code, "");
  assert.match(expired.error, /인증번호가 만료/);
  assert.match(expireIfCurrent(verified, verified.session).error, /다시 인증/);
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
