/* global importScripts, firebase */

// 탭이 닫혀 있거나 다른 탭을 볼 때 온 푸시를 시스템 알림으로 띄우는 서비스 워커다.
// 사이트 맨 위(/)에 있어야 사이트 전체를 맡을 수 있어 public 바로 아래에 둔다.

// 서비스 워커는 npm 패키지를 못 써서 CDN에서 불러온다. 페이지 쪽 npm firebase와 같은 버전으로 맞춘다.
importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js");

// 알림을 누르면 링크 화면을 연다.
// Firebase 기본 동작은 사이트 탭이 이미 열려 있으면 그 탭을 앞으로 가져오기만 하고 링크로 옮기지 않아 직접 처리한다.
// firebase.messaging()보다 먼저 등록해야 먼저 실행되어 Firebase 기본 처리를 막을 수 있다.
self.addEventListener("notificationclick", (event) => {
  // Firebase가 알림을 띄울 때 받은 내용을 FCM_MSG에 담아 둔다. 링크는 백엔드 PushSender가 넣은 값이다.
  const link = event.notification.data?.FCM_MSG?.fcmOptions?.link;
  if (!link) return;
  // Firebase 기본 처리가 한 번 더 돌지 않게 막는다. 주소 검사보다 먼저 해야 Firebase가 대신 열지 않는다.
  event.stopImmediatePropagation();
  event.notification.close();
  const url = new URL(link, self.location.origin);
  // 다른 사이트 주소는 열지 않는다.
  if (url.origin !== self.location.origin) return;
  event.waitUntil(openLink(url.href));
});

// 이 사이트 탭이 열려 있으면 그 탭을 링크로 옮기고 앞으로 가져온다. 없으면 새 탭으로 연다.
async function openLink(href) {
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const opened = windows.find((client) => new URL(client.url).origin === self.location.origin);
  if (!opened) return self.clients.openWindow(href);
  // 이미 그 화면이면 다시 불러오지 않고 앞으로만 가져온다. 쓰던 입력이 사라지지 않게 한다.
  if (opened.url === href) return opened.focus();
  try {
    const moved = await opened.navigate(href);
    return moved?.focus();
  } catch {
    // 서비스 워커가 맡기 전에 열린 탭은 옮길 수 없어 오류가 난다. 이때는 새 탭으로 연다.
    return self.clients.openWindow(href);
  }
}

// public 파일은 Vite가 손대지 않아 .env 값을 쓸 수 없다.
// 그래서 등록할 때 주소 뒤에 붙여 넘긴 설정 값을 내 주소에서 꺼내 쓴다.
const params = new URL(self.location).searchParams;

// 값 없이 초기화하면 서비스 워커가 오류로 멈춰서, 값이 있을 때만 켠다.
if (params.get("apiKey")) {
  firebase.initializeApp({
    apiKey: params.get("apiKey"),
    authDomain: params.get("authDomain"),
    projectId: params.get("projectId"),
    storageBucket: params.get("storageBucket"),
    messagingSenderId: params.get("messagingSenderId"),
    appId: params.get("appId"),
  });

  // 서버가 알림 형태로 보내면 Firebase가 알아서 시스템 알림을 띄운다. 누를 때 처리는 위에서 직접 한다.
  firebase.messaging();
}
