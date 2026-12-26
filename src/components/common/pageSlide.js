import { flushSync } from "react-dom";

const PHONE_QUERY = "(max-width: 500px) and (prefers-reduced-motion: no-preference)";
let isSliding = false;
const MAX_WAIT = 600; // 새 화면이 뜨기를 기다리는 가장 긴 시간(ms)

// 폰에서만 밀어서 넘긴다. PC이거나 지원하지 않는 브라우저이면 바로 바꾼다.
// 움직임은 index.css에 있고, 방향은 <html data-slide>로 알려 준다.
function slide(update, isBack) {
  if (!document.startViewTransition || !matchMedia(PHONE_QUERY).matches) {
    update();
    return;
  }
  document.documentElement.dataset.slide = isBack ? "back" : "forward";
  isSliding = true;
  document.startViewTransition(update).finished.finally(() => {
    isSliding = false;
  });
}

/** 지금 화면을 밀어서 넘기는 중인지. 새 화면이 따로 들어오는 움직임을 겹쳐 쓰지 않으려고 본다. */
export function isPageSliding() {
  return isSliding;
}

// 라우터는 새 화면을 조금 뒤에 그리므로, 지금 화면이 빠질 때까지 기다린다
function waitForNextPage(page) {
  return new Promise((resolve) => {
    const finish = () => {
      observer.disconnect();
      clearTimeout(timer);
      resolve();
    };
    const observer = new MutationObserver(() => {
      if (!page?.isConnected) finish();
    });
    const timer = setTimeout(finish, MAX_WAIT);
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

/** 다른 주소로 갈 때 쓴다. navigatePage 안에서 navigate를 부른다. */
export function slideToPage(navigatePage, isBack = false) {
  slide(() => {
    const nextPage = waitForNextPage(document.querySelector("#root > :last-child"));
    navigatePage();
    return nextPage;
  }, isBack);
}

/** 주소는 그대로이고 화면 내용만 바뀔 때 쓴다. */
export function slideInPage(updateState, isBack = false) {
  slide(() => flushSync(updateState), isBack);
}
