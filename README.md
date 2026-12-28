<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:000d24,50:1b2a5a,100:6b5bd6&height=200&section=header&text=MAJU%20Frontend&fontSize=60&fontColor=ffffff&fontAlignY=38&desc=마주%20볼수록%20서로의%20색이%20물든다&descSize=18&descAlignY=60&animation=fadeIn" width="100%" />

[![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)](#-기술-스택)
[![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=flat-square&logo=vite&logoColor=white)](#-기술-스택)
[![Redux](https://img.shields.io/badge/Redux_Toolkit-764ABC?style=flat-square&logo=redux&logoColor=white)](#-기술-스택)
[![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white)](#-기술-스택)
[![Frontend CI](https://github.com/Kosta-Final-1/MAJU_front/actions/workflows/ci.yml/badge.svg)](https://github.com/Kosta-Final-1/MAJU_front/actions/workflows/ci.yml)

[🌐 서비스](https://majuhada.xyz) · [🏠 조직 소개](https://github.com/Kosta-Final-1) · [⚙️ MAJU_back](https://github.com/Kosta-Final-1/MAJU_back)

</div>

<br/>

## 📌 소개

**MAJU_front**는 MAJU 서비스의 React 웹앱입니다.
마주하고 싶은 사람을 페르소나로 만들고, 밤하늘과 우주를 모티프로 한 화면에서 그 사람과 대화합니다.

- 📱 **모바일 우선 PWA** — 홈 화면에 앱처럼 설치하고, iOS 홈 화면 앱에서도 푸시를 받습니다.
- 🌌 **3D 화면** — 페르소나를 "마주하는" 우주 장면을 WebGL(three.js)로 그립니다.
- 🧑‍🤝‍🧑 **단계별 페르소나 만들기** — 기본 정보 → 말투 → 더 알려 주기 → 기억일 → 미리보기, 초안은 단계마다 저장됩니다.

<br/>

## ✨ 주요 화면

| 영역 | 화면 | 경로 |
|---|---|---|
| 🚀 시작 | 스플래시 · 온보딩 · 시작 | `/`, `/onboarding`, `/start` |
| 🔐 인증 | 로그인 · 약관 동의 · 회원가입 · 비밀번호 재설정 | `/login`, `/signup/terms`, `/signup`, `/password-reset` |
| 👋 환영 | 첫 사용자 준비 (나의 정보 · 페르소나 만들기) | `/welcome`, `/welcome/my-info` |
| 🧑‍🤝‍🧑 페르소나 만들기 | 시작 → 기본 정보 → 말투 → 더 알려 주기 → 기억일 → 프로필 미리보기 → 대화 미리보기 → 완료 | `/personas/new/start`, `/personas/new`, `/personas/drafts/:personaId/step/1~5` |
| ⚙️ 페르소나 설정 | 기본 정보 · 말투 · 카카오톡 가져오기 · 기억일 · 앨범 | `/personas/:personaId/settings/*` |
| 🌌 마주하기 | 마주 홈 (3D 우주) · 채팅방 | `/maju`, `/chat-rooms/:roomId` |
| 🙋 마이 | 프로필 · 나의 날 · 설정 · 탈퇴 | `/my`, `/my/profile`, `/my/days`, `/my/settings` |
| 💳 구독 | 구독 관리 · 결제 내역 · 페르소나 선택 · 카드 등록 결과 | `/my/subscription/*` |

<br/>

## 🛠 기술 스택

| 구분 | 기술 |
|:---:|---|
| **Framework** | React 19, Vite 8 |
| **Language** | JavaScript (ES Modules) |
| **Routing** | React Router 7 |
| **State** | Redux Toolkit, react-redux |
| **HTTP** | Axios (인증 인터셉터, `/api` 같은 출처 호출) |
| **Styling** | CSS Modules, three.js (마주하기 3D 장면) |
| **Push / PWA** | Firebase Cloud Messaging, Web App Manifest, 서비스 워커 |
| **Payment** | 토스페이먼츠 (카드 등록) |
| **Quality** | ESLint, Node 내장 테스트 러너 (`node:test`) |
| **Deploy** | Docker (Nginx), GitHub Actions → GHCR → EC2 |

<br/>

## 📂 폴더 구조

```
src/
├── api/            # 도메인별 API 함수 (auth, persona, chat, memory, push, subscription …)
│   ├── apiClient.js
│   └── authInterceptor.js
├── pages/          # 라우트 단위 화면 (start, auth, welcome, persona, chat, member, subscription …)
├── components/     # 화면 조각 (persona, chat, scene, album, popup, push …)
├── hooks/          # 도메인별 커스텀 훅
├── utils/          # 도메인별 순수 함수 · 검증
├── assets/         # 폰트 · 이미지 · 3D 장면 리소스
├── App.jsx         # 라우트 정의
└── main.jsx
public/
├── manifest.webmanifest       # PWA 설정
├── firebase-messaging-sw.js   # 푸시 서비스 워커
└── icons/
nginx/default.conf             # 운영 이미지의 Nginx 설정
tests/                         # node:test 테스트
```

> 파일은 역할별(`pages`, `components`, `hooks` …)로 나누고, 그 아래에서 도메인별로 묶습니다. 자세한 규칙은 [FE 코드 컨벤션](docs/fe-code-convention.md)을 참고하세요.

<br/>

## 🚀 실행하기

### 사전 요구사항

- Node.js 24 (CI와 같은 버전)
- 실행 중인 [MAJU_back](https://github.com/Kosta-Final-1/MAJU_back) 서버

### 1. 설치

```bash
git clone https://github.com/Kosta-Final-1/MAJU_front.git
cd MAJU_front
npm install
```

### 2. 환경 변수

```bash
cp .env.example .env
```

| 환경 변수 | 필수 | 설명 |
|---|:---:|---|
| `BACKEND_URL` | ✅ | Vite 개발 서버가 `/api` 요청을 넘길 백엔드 주소 (예: `http://localhost:8080`) |
| `VITE_API_BASE_URL` | ✅ | 브라우저에서 호출하는 API 경로 |
| `VITE_FIREBASE_*` | | Firebase 웹 앱 설정 · VAPID 키. 비워 두면 푸시만 꺼집니다 |
| `VITE_TOSS_CLIENT_KEY` | | 토스페이먼츠 클라이언트 키 (카드 등록 화면) |

> 실제 키 값은 저장소에 올리지 않습니다. 필요하면 팀에 문의해 주세요.

### 3. 실행 · 빌드

```bash
npm run dev        # 개발 서버 (http://localhost:5173)
npm run lint       # ESLint
npm run build      # 운영 빌드 (dist/)
npm run preview    # 빌드 결과 미리보기
node --test tests/ # 테스트
```

<br/>

## 🔄 CI/CD

| 워크플로 | 시점 | 내용 |
|---|---|---|
| [Frontend CI](.github/workflows/ci.yml) | `dev` · `main` 대상 PR, `dev` 머지 | `npm ci` → 린트 → 빌드, Docker 이미지 빌드 확인 |
| [Frontend CD](.github/workflows/cd.yml) | `main` 머지 | Nginx 이미지 빌드 → GHCR → EC2 배포 |

<br/>

## 🤝 협업 규칙

- **브랜치:** `type/MAJU-번호-작업` (예: `feat/MAJU-19-persona-create`) → `dev`로 PR
- **커밋:** `feat: ...`, `fix: ...`, `design: ...` 형식. 아래 훅을 켜면 브랜치의 Jira 키(`MAJU-번호`)가 자동으로 붙습니다.
  ```bash
  git config core.hooksPath .githooks
  ```
- **리뷰:** CodeRabbit 자동 리뷰 + 팀원 리뷰

<br/>

## 📚 문서

| 문서 | 내용 |
|---|---|
| [FE 코드 컨벤션](docs/fe-code-convention.md) | 네이밍 · 폴더 구조 · 컴포넌트 규칙 |
| [페르소나 만들기 1단계](docs/MAJU-19-persona-create-summary.md) | 기본 정보 화면 설계와 저장 흐름 |
| [채팅방 UI](docs/chat-room-ui.md) | 채팅방 화면 구성 |
| [팝업 UI](docs/popup-ui.md) | 공통 팝업 구성 |

<br/>

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:6b5bd6,50:1b2a5a,100:000d24&height=100&section=footer" width="100%" />

**KOSTA Final Project · Team 1**

</div>
