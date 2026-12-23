export const emptySession = { email: "", expiresAt: 0, resendAt: 0 };

export function issuedSession(email, data, now) {
  return {
    email,
    verificationId: data.verificationId,
    expiresAt: now + data.expiresInSeconds * 1000,
    resendAt: now + data.resendAfterSeconds * 1000,
  };
}

export function confirmedSession(email, data, now) {
  return {
    email,
    verificationToken: data.verificationToken,
    expiresAt: now + data.expiresInSeconds * 1000,
    resendAt: 0,
  };
}

export function expireSession(session) {
  return { ...emptySession, resendAt: session.resendAt };
}

export function validToken(session, email, now) {
  return email === session.email && now < session.expiresAt ? session.verificationToken : undefined;
}

export function retryDeadline(header, now) {
  const seconds = Number(header);
  return now + (Number.isSafeInteger(seconds) && seconds > 0 ? seconds : 60) * 1000;
}

// 만료 시각이 같더라도 다른 발급 건의 코드와 안내 문구는 건드리지 않는다.
export function expireIfCurrent(state, session) {
  if (state.session !== session) return state;
  return {
    session: expireSession(session),
    code: "",
    error: session.verificationToken
      ? "인증 시간이 지났어요. 이메일을 다시 인증해 주세요."
      : "인증번호가 만료됐어요. 새 번호를 받아 주세요.",
  };
}

const addressKey = (email) => email.trim().toLowerCase();

export function rememberDeadline(deadlines, email, until, now) {
  for (const [key, deadline] of deadlines) {
    if (deadline <= now) deadlines.delete(key);
  }
  if (until > now) deadlines.set(addressKey(email), until);
  else deadlines.delete(addressKey(email));
}

export function resetSession(email, deadlines, now) {
  const resendAt = deadlines.get(addressKey(email));
  return resendAt > now ? { ...emptySession, resendAt } : emptySession;
}
