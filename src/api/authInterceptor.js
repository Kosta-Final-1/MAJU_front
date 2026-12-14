const SESSION_KEY = "maju.auth";

export function getAccessToken() {
  for (const storageName of ["sessionStorage", "localStorage"]) {
    try {
      const session = JSON.parse(window[storageName].getItem(SESSION_KEY));
      if (typeof session?.accessToken === "string" && session.expiresAt > Date.now()) {
        return session.accessToken;
      }
    } catch {
      // Try the other storage when this one is unavailable or has invalid data.
    }
  }
  return null;
}

export function saveAccessToken(accessToken, expiresIn, remember) {
  const storage = remember ? window.localStorage : window.sessionStorage;
  const previousStorage = remember ? window.sessionStorage : window.localStorage;
  storage.setItem(
    SESSION_KEY,
    JSON.stringify({
      accessToken,
      expiresAt: Date.now() + expiresIn * 1000,
    }),
  );
  previousStorage.removeItem(SESSION_KEY);
}

export function attachAccessToken(config, requestUrl) {
  if (config.skipAuth || config.headers.has("Authorization")) return config;
  const url = new URL(requestUrl, window.location.origin);
  if (url.origin !== window.location.origin) return config;

  const token = getAccessToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
}

export function clearAccessToken() {
  window.sessionStorage.removeItem(SESSION_KEY);
  window.localStorage.removeItem(SESSION_KEY);
}
