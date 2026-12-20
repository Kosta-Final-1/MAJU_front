/**
 * 여기서 하는 작업은 토큰을 저장하고
 * 현재 탭이 그 토큰을 써도 되는지 판단하고
 * 보호 API요청에 붙이는 작업
 *
 * 즉. 토큰을 사용하는 작업에서 전처리로 작업하는 곳
 *
 * 프론트에서 세션을 관리하는 파일
 */

export const SHARED_LOGIN_LOCK = "maju:shared-login";
const SESSION_KEY = "maju.auth";
const SESSION_CHANGED_EVENT = "maju:session-changed";
const SESSION_REQUIRED_EVENT = "maju:session-required";
const MAX_TIMEOUT = 2_147_483_647;
let rejectedToken = null;

// 시작: 세션 조회와 탭 연결에서 호출합니다.
// 역할: 저장된 레코드를 읽습니다. 다음: 호출자가 탭 연결과 만료 여부를 확인합니다.
const readSession = (storageName, fallback = null) => {
  try {
    return JSON.parse(window[storageName].getItem(SESSION_KEY));
  } catch {
    return fallback;
  }
};

// 다른탭에서 세션을 열 때 기존에 있는 세션을 확인하고 기존세션과 새로운 세션을 연결하기 위함
// 세션을 만들었다면 true, 기존에 세션이 있거나 에러일때는 false
export function bindSharedSession() {
  const shared = readSession("localStorage");
  if (!shared?.sessionId || shared.expiresAt <= Date.now()) return false;

  try {
    const tabStorage = window.sessionStorage;
    if (tabStorage.getItem(SESSION_KEY)) return false;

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
  if (
    typeof session?.accessToken !== "string" || //문자열인지
    !session.accessToken.trim() || //공백 여부
    !Number.isFinite(session.expiresAt) || // 비교가능한 숫자인지 isFinite는 유한수를 확인하는 함수
    session.expiresAt <= Date.now() || // 만료시각이ㅣ 아직 지나지 않았는지
    session.accessToken === rejectedToken // 거부된 토큰을 다시 사용하지 않도록하기 위함.
  )
    return null;

  return session;
};

// 시작: authApi와 요청 인터셉터에서 호출합니다.
// 역할: 검증된 토큰만 꺼냅니다. 다음: 로그인 상태를 표시하거나 인증 헤더를 만듭니다.
export function getAccessToken() {
  // a ?? "defalut" a가 null, undefined면 defalut 반환(sql에서 isnull과 동일)
  // getActiveSession?. 이 값이 null 일때는 undefined가 반환된다. -> 값 통일(null)하기 위함
  return getActiveSession()?.accessToken ?? null;
}

// 시작: authApi.login이 요청 시작과 응답 시점에 호출합니다.
// 역할: 공유 세션 변경 여부를 비교할 식별자를 반환합니다. 다음: 충돌 여부를 판단합니다.
// 세션을 저장, 읽는곳이 같게 하기 위함.
export function getSharedSessionId() {
  return readSession("localStorage")?.sessionId ?? null;
}

// 시작: authApi.login이 로그인 응답을 검증한 후 호출합니다.
// 역할: 탭 상태를 먼저 저장하고, 로그인 유지일 때만 공유 토큰을 기록합니다.
// 다음: 모든 저장이 성공하면 화면에 세션 변경을 알리고, 실패하면 로그인 폼에 오류를 전달합니다.
export function saveAccessToken(accessToken, expiresIn, remember) {
  const tabStorage = window.sessionStorage; // 세션 스토리지 접근
  const session = { accessToken, expiresAt: Date.now() + expiresIn * 1000 }; // 토큰, 만료시간 저장

  if (remember) {
    //로그인 유지 체크했을 때
    const previousTabValue = tabStorage.getItem(SESSION_KEY); //이전값 저장
    // 세션 id생성
    const sessionId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    // 세션 스토리지에 세션 id 저장
    tabStorage.setItem(SESSION_KEY, JSON.stringify({ sharedSessionId: sessionId }));
    try {
      // 로컬 스토리지에 세션값, 세션 id저장
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, sessionId }));
    } catch (error) {
      // 저장 시도했던 값 제거
      if (previousTabValue === null) tabStorage.removeItem(SESSION_KEY);
      else tabStorage.setItem(SESSION_KEY, previousTabValue); // 값 있으면 이전 값
      throw error;
    }
  } else {
    tabStorage.setItem(SESSION_KEY, JSON.stringify(session));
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
      timer = setTimeout(
        refresh,
        Math.min(MAX_TIMEOUT, Math.max(0, session.expiresAt - Date.now())),
      );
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
  // 사용이유는 이미 있는 토큰에 새 값으로 바뀌는 것을 막는 것
  // skipAuth: 인증이 필요한지에 대한 여부(true면 인증 불필요)
  // headers에 "Authorization"가 있는지에 대한 여부
  if (config.skipAuth || config.headers.has("Authorization")) return config;

  // 다른 출처(주소가 다르거나, 포트가 다르거나)에 보내는 작업에 대해서 토큰을 안붙이기 위함.
  // 같은 출처(프로토콜, 호스트, 포트가 모두 같은 주소) 에만 토큰을 붙이기 위함.
  const url = new URL(requestUrl, window.location.origin);
  if (url.origin !== window.location.origin) return config;

  bindSharedSession();
  const session = getActiveSession();
  const token = session?.accessToken;
  if (!token) {
    window.dispatchEvent(new Event(SESSION_REQUIRED_EVENT));
    throw new Error("An active session is required"); // 토큰 없는 보호요청을 막기 위함.
  }

  config.majuSessionToken = token;
  config.majuSharedSessionId = session.sessionId;
  config.headers.set("Authorization", `Bearer ${token}`);
  return config;
}

const UNREADABLE = Symbol("storage unavailable");

// 삭제가 차단되면 같은 세션인지 다시 확인한 뒤 토큰 없는 표식으로 교체합니다.
function clearSharedToken(token, sharedId, marker) {
  const matches = (session) => session?.sessionId === sharedId && session.accessToken === token;
  const shared = readSession("localStorage", UNREADABLE);
  if (shared === UNREADABLE) return false;
  if (!matches(shared)) return true;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    const current = readSession("localStorage", UNREADABLE);
    if (current === UNREADABLE) return false;
    if (!matches(current)) return true;
    try {
      window.localStorage.setItem(SESSION_KEY, marker);
    } catch {
      return false;
    }
  }
  return true;
}

async function endSession(config, rejected) {
  const token = config?.majuSessionToken;
  if (!token) return { cleanupSucceeded: false };
  const sharedId = config.majuSharedSessionId;
  const marker = JSON.stringify(rejected ? { rejected: true } : { signedOut: true });

  const cleanUp = (allowSharedWrite) => {
    let cleanupSucceeded = !sharedId || (allowSharedWrite && clearSharedToken(token, sharedId, marker));
    const tab = readSession("sessionStorage", UNREADABLE);
    const matchesTab = sharedId ? tab?.sharedSessionId === sharedId : tab?.accessToken === token;
    if (tab === UNREADABLE) cleanupSucceeded = false;
    if ((matchesTab || tab === UNREADABLE) && rejectedToken !== token) {
      rejectedToken = token;
      if (matchesTab) {
        try {
          window.sessionStorage.setItem(SESSION_KEY, marker);
        } catch {
          cleanupSucceeded = false;
        }
      }
      window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
      if (rejected && matchesTab) window.dispatchEvent(new Event(SESSION_REQUIRED_EVENT));
    }
    return { cleanupSucceeded };
  };

  if (!sharedId) return cleanUp(false);
  try {
    const locks = globalThis.navigator?.locks;
    if (locks) return await locks.request(SHARED_LOGIN_LOCK, { mode: "exclusive" }, () => cleanUp(true));
  } catch {
    // 잠금 실패 시 새 로그인과 충돌할 수 있는 공유 쓰기를 생략합니다.
    return cleanUp(false);
  }
  return cleanUp(true);
}

export function rejectAccessToken(config) {
  return endSession(config, true);
}

export function clearAccessToken(config) {
  return endSession(config, false);
}
