const SESSION_KEY = "maju.auth";
const LEGACY_SHARED_KEY = "maju.auth.shared";
const LEGACY_REJECTED_KEY = "maju.auth.rejected";
const SESSION_CHANGED_EVENT = "maju:session-changed";
const SESSION_REQUIRED_EVENT = "maju:session-required";
const MAX_TIMEOUT = 2_147_483_647;
let rejectedToken = null;

// 시작: 세션 조회와 탭 연결에서 호출합니다.
// 역할: 저장된 레코드를 읽습니다. 다음: 호출자가 탭 연결과 만료 여부를 확인합니다.
const readSession = (storageName) => {
  try {
    return JSON.parse(window[storageName].getItem(SESSION_KEY));
  } catch {
    return null;
  }
};

// 시작: App 초기 진입과 세션 변경 감지에서 호출합니다.
// 역할: 새 탭을 공유 세션에 연결합니다. 다음: 저장에 성공한 경우에만 토큰을 사용할 수 있습니다.
export function bindSharedSession() {
  const shared = readSession("localStorage");
  if (!shared?.sessionId || shared.expiresAt <= Date.now()) return false;

  try {
    const tabStorage = window.sessionStorage;
    if (tabStorage.getItem(SESSION_KEY) || tabStorage.getItem(LEGACY_SHARED_KEY)) return false;

    tabStorage.setItem(SESSION_KEY, JSON.stringify({ sharedSessionId: shared.sessionId }));
    return true;
  } catch {
    return false;
  }
}

// 시작: 화면의 로그인 상태 확인과 보호 요청 직전에 호출합니다.
// 역할: 현재 탭에 연결된 세션만 검증합니다. 다음: 사용할 토큰 또는 null을 반환합니다.
const getActiveSession = () => {
  const tab = readSession("sessionStorage");
  const session = tab?.sharedSessionId ? readSession("localStorage") : tab;
  if (tab?.sharedSessionId && tab.sharedSessionId !== session?.sessionId) return null;
  if (typeof session?.accessToken !== "string" || !session.accessToken.trim() ||
      !Number.isFinite(session.expiresAt) || session.expiresAt <= Date.now() ||
      session.accessToken === rejectedToken) return null;

  return session;
};

// 시작: authApi와 요청 인터셉터에서 호출합니다.
// 역할: 검증된 토큰만 꺼냅니다. 다음: 로그인 상태를 표시하거나 인증 헤더를 만듭니다.
export function getAccessToken() {
  return getActiveSession()?.accessToken ?? null;
}

// 시작: authApi.login이 요청 시작과 응답 시점에 호출합니다.
// 역할: 공유 세션 변경 여부를 비교할 식별자를 반환합니다. 다음: 충돌 여부를 판단합니다.
export function getSharedSessionId() {
  return readSession("localStorage")?.sessionId ?? null;
}

// 시작: authApi.login이 로그인 응답을 검증한 후 호출합니다.
// 역할: 탭 상태를 먼저 저장하고, 로그인 유지일 때만 공유 토큰을 기록합니다.
// 다음: 모든 저장이 성공하면 화면에 세션 변경을 알리고, 실패하면 로그인 폼에 오류를 전달합니다.
export function saveAccessToken(accessToken, expiresIn, remember) {
  const tabStorage = window.sessionStorage;
  const session = { accessToken, expiresAt: Date.now() + expiresIn * 1000 };

  if (remember) {
    const previousTabValue = tabStorage.getItem(SESSION_KEY);
    const sessionId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");

    tabStorage.setItem(SESSION_KEY, JSON.stringify({ sharedSessionId: sessionId }));
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, sessionId }));
    } catch (error) {
      if (previousTabValue === null) tabStorage.removeItem(SESSION_KEY);
      else tabStorage.setItem(SESSION_KEY, previousTabValue);
      throw error;
    }
  } else {
    tabStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  try {
    tabStorage.removeItem(LEGACY_SHARED_KEY);
    tabStorage.removeItem(LEGACY_REJECTED_KEY);
  } catch {
    // 이전 버전 기록을 지우지 못해도 방금 저장한 세션 레코드가 우선합니다.
  }
  rejectedToken = null;
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
}

// 시작: Login과 Start가 로그인 상태를 구독할 때 호출합니다.
// 역할: 다른 탭의 저장, 현재 탭의 세션 변경, 만료를 감지합니다. 다음: 화면을 갱신합니다.
export function subscribeToSession(onChange) {
  let timer;

  // 시작: 구독 직후와 세션 변경 시 호출합니다. 다음: 만료 시간에 refresh가 실행됩니다.
  const scheduleExpiration = () => {
    clearTimeout(timer);
    const session = getActiveSession();
    if (session) {
      timer = setTimeout(refresh, Math.min(MAX_TIMEOUT, Math.max(0, session.expiresAt - Date.now())));
    }
  };

  // 시작: 저장 이벤트, 탭 포커스 또는 만료 타이머에서 호출합니다. 다음: 구독자에게 알립니다.
  const refresh = () => {
    bindSharedSession();
    scheduleExpiration();
    onChange();
  };

  // 시작: 다른 탭에서 저장소를 변경했을 때 호출합니다. 다음: 세션 관련 변경만 갱신합니다.
  const handleStorage = (event) => {
    if (event.key === SESSION_KEY || event.key === null) refresh();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(SESSION_CHANGED_EVENT, refresh);
  window.addEventListener("focus", refresh);
  refresh();

  return () => {
    clearTimeout(timer);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(SESSION_CHANGED_EVENT, refresh);
    window.removeEventListener("focus", refresh);
  };
}

// 시작: App에서 구독합니다. 역할: 인증이 필요한 상황을 전달합니다.
// 다음: App이 세션 만료 안내로 이동합니다.
export function subscribeToSessionRequired(onRequired) {
  window.addEventListener(SESSION_REQUIRED_EVENT, onRequired);
  return () => window.removeEventListener(SESSION_REQUIRED_EVENT, onRequired);
}

// 시작: Axios의 요청 인터셉터에서 호출합니다.
// 역할: 유효한 같은 출처 세션의 토큰만 붙입니다. 다음: 요청을 보내거나 재로그인 안내로 이동합니다.
export function attachAccessToken(config, requestUrl) {
  if (config.skipAuth || config.headers.has("Authorization")) return config;
  const url = new URL(requestUrl, window.location.origin);
  if (url.origin !== window.location.origin) return config;

  bindSharedSession();
  const token = getAccessToken();
  if (!token) {
    window.dispatchEvent(new Event(SESSION_REQUIRED_EVENT));
    throw new Error("An active session is required");
  }

  config.majuSessionToken = token;
  config.headers.set("Authorization", `Bearer ${token}`);
  return config;
}

// 시작: 보호 요청이 401을 반환할 때 Axios 응답 인터셉터에서 호출합니다.
// 역할: 현재 탭이 사용한 토큰을 무효 처리합니다. 다음: 세션을 갱신하고 재로그인 안내로 이동합니다.
export function rejectAccessToken(token) {
  if (!token || token !== getAccessToken()) return;

  rejectedToken = token;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ rejected: true }));
  } catch {
    // 저장에 실패해도 현재 문서에서는 같은 토큰으로 다시 요청하지 않습니다.
  }
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
  window.dispatchEvent(new Event(SESSION_REQUIRED_EVENT));
}
