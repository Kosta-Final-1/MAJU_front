// 이번 방문에서 나의 정보를 처음 입력한 사람만 환영 화면을 이어서 본다. 탭을 닫으면 사라진다.
const KEY = "maju.onboarding";

export function startOnboarding(userId) {
  sessionStorage.setItem(KEY, String(userId));
}

/** userId를 빼면 환영 순서를 밟는 중인지만 본다. */
export function isOnboarding(userId) {
  const saved = sessionStorage.getItem(KEY);
  return userId === undefined ? saved !== null : saved === String(userId);
}

export function endOnboarding() {
  sessionStorage.removeItem(KEY);
}
