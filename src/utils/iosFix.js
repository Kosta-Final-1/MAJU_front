import { isIosDevice } from "./push/iosInstall.js";

const POINTER_EVENTS = ["pointerdown", "pointermove", "pointerup"];
const NO_INPUT_ZOOM = "maximum-scale=1";

// 아이폰 홈 화면 앱에서는 이 빈 리스너가 없으면 터치가 화면까지 오지 않는다.
// 우주 화면에서 밀어도 우주인이 안 움직였다. 아무 일도 안 하지만 지우지 않는다.
function keepTouchWorking() {
  POINTER_EVENTS.forEach((type) => {
    document.addEventListener(type, () => {}, { capture: true, passive: true });
  });
}

// 아이폰은 16px보다 작은 입력창을 누르면 화면을 확대한다. 이를 막는다.
// 안드로이드는 이 설정이 손가락 확대까지 막아서 아이폰에만 붙인다.
function stopInputZoom() {
  const viewport = document.querySelector('meta[name="viewport"]');
  if (isIosDevice() && viewport) {
    viewport.content = `${viewport.content}, ${NO_INPUT_ZOOM}`;
  }
}

/** 아이폰에서만 생기는 문제를 앱이 시작될 때 한 번 막는다. */
export function applyIosFixes() {
  keepTouchWorking();
  stopInputZoom();
}
