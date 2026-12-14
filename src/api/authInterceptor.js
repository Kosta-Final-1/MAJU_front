const SESSION_KEY = "maju.auth";
const SESSION_CHANGED_EVENT = "maju:session-changed";
const SHARED_SESSION_KEY = "maju.auth.shared";
const REJECTED_SESSION_KEY = "maju.auth.rejected";
const SESSION_REQUIRED_EVENT = "maju:session-required";
const MAX_TIMEOUT = 2_147_483_647;
const tabValues = new Map();

const readSession = (storageName) => {
  try {
    const session = JSON.parse(window[storageName].getItem(SESSION_KEY));
    if (typeof session?.accessToken === "string" && session.accessToken.trim() &&
        Number.isFinite(session.expiresAt)) {
      return session;
    }
  } catch {
    // The other storage can still contain an available session.
  }
  return null;
};

const readTabValue = (key) => {
  try {
    return window.sessionStorage.getItem(key) ?? tabValues.get(key) ?? null;
  } catch {
    return tabValues.get(key) ?? null;
  }
};

const writeTabValue = (key, token) => {
  tabValues.set(key, token);
  try {
    window.sessionStorage.setItem(key, token);
  } catch {
    // Keep the binding in memory when browser storage is unavailable.
  }
};

export function bindSharedSession() {
  if (readSession("sessionStorage") || readTabValue(SHARED_SESSION_KEY)) return;

  const session = readSession("localStorage");
  if (session?.expiresAt > Date.now()) {
    writeTabValue(SHARED_SESSION_KEY, session.accessToken);
  }
}

const getActiveSession = () => {
  const tabSession = readSession("sessionStorage");
  const sharedSession = readSession("localStorage");
  const boundToken = readTabValue(SHARED_SESSION_KEY);
  const session = tabSession ?? (boundToken && boundToken !== sharedSession?.accessToken
    ? null
    : sharedSession);

  return session?.expiresAt > Date.now() &&
    session.accessToken !== readTabValue(REJECTED_SESSION_KEY) ? session : null;
};

export function subscribeToSessionRequired(onRequired) {
  window.addEventListener(SESSION_REQUIRED_EVENT, onRequired);
  return () => window.removeEventListener(SESSION_REQUIRED_EVENT, onRequired);
}

const requireSession = () => window.dispatchEvent(new Event(SESSION_REQUIRED_EVENT));

export function rejectAccessToken(token) {
  if (!token || token !== getAccessToken()) return;

  writeTabValue(REJECTED_SESSION_KEY, token);
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
  requireSession();
}

export function getAccessToken() {
  return getActiveSession()?.accessToken ?? null;
}

export function subscribeToSession(onChange) {
  let timer;

  const scheduleExpiration = () => {
    clearTimeout(timer);
    const session = getActiveSession();
    if (session) {
      timer = setTimeout(refresh, Math.min(MAX_TIMEOUT, Math.max(0, session.expiresAt - Date.now())));
    }
  };

  const refresh = () => {
    bindSharedSession();
    scheduleExpiration();
    onChange();
  };

  const handleStorage = (event) => {
    if (event.key === SESSION_KEY || event.key === null) refresh();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(SESSION_CHANGED_EVENT, refresh);
  window.addEventListener("focus", refresh);
  scheduleExpiration();

  return () => {
    clearTimeout(timer);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(SESSION_CHANGED_EVENT, refresh);
    window.removeEventListener("focus", refresh);
  };
}

export function saveAccessToken(accessToken, expiresIn, remember) {
  const storage = remember ? window.localStorage : window.sessionStorage;
  const savedAt = Date.now();
  storage.setItem(
    SESSION_KEY,
    JSON.stringify({ accessToken, expiresAt: savedAt + expiresIn * 1000, savedAt }),
  );

  window.sessionStorage.removeItem(REJECTED_SESSION_KEY);
  tabValues.delete(REJECTED_SESSION_KEY);
  if (remember) {
    writeTabValue(SHARED_SESSION_KEY, accessToken);
    window.sessionStorage.removeItem(SESSION_KEY);
  }
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
}

export function attachAccessToken(config, requestUrl) {
  if (config.skipAuth || config.headers.has("Authorization")) return config;
  const url = new URL(requestUrl, window.location.origin);
  if (url.origin !== window.location.origin) return config;

  bindSharedSession();
  const token = getAccessToken();
  if (!token) {
    requireSession();
    throw new Error("An active session is required");
  }

  config.majuSessionToken = token;
  config.headers.set("Authorization", `Bearer ${token}`);
  return config;
}
