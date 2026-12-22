/* global importScripts, firebase */

// 탭이 닫혀 있거나 다른 탭을 볼 때 온 푸시를 시스템 알림으로 띄우는 서비스 워커다.
// 사이트 맨 위(/)에 있어야 사이트 전체를 맡을 수 있어 public 바로 아래에 둔다.

// 서비스 워커는 npm 패키지를 못 써서 CDN에서 불러온다. 페이지 쪽 npm firebase와 같은 버전으로 맞춘다.
importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js");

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

  // 서버가 알림 형태로 보내면 Firebase가 알아서 시스템 알림을 띄우고, 누르면 링크를 연다.
  firebase.messaging();
}
