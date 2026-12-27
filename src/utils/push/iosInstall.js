// 아이폰·아이패드인지 확인한다.
// 최신 아이패드는 자기를 맥(Macintosh)이라고 소개해서, 맥인데 터치가 되면 아이패드로 본다.
export const isIosDevice = () => {
  const { userAgent, maxTouchPoints } = navigator;
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
};

// 홈 화면에 추가한 앱으로 열었는지 확인한다.
// 표준 방식(display-mode)과, 아이폰 예전 방식(navigator.standalone)을 함께 본다.
const isStandaloneApp = () =>
  window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

// 아이폰인데 사파리 탭으로 열었는지 확인한다. 이때는 푸시를 쓸 수 없어 홈 화면 추가 안내를 보여준다.
export const isIosBrowserTab = () => isIosDevice() && !isStandaloneApp();
