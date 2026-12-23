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

// 서버가 이메일별 제한과 IP 제한을 구분하지 않으므로 다른 주소까지 차단하지 않는다.
export function resetSession(email, limit, now) {
  return limit && limit.email === email.trim().toLowerCase() && limit.until > now
    ? { ...emptySession, resendAt: limit.until }
    : emptySession;
}
