# 1) 빌드 단계: Node로 React 앱을 정적 파일(dist)로 만든다. CI와 같은 Node 24를 쓴다.
FROM node:24-alpine AS build
WORKDIR /app

# 의존성 목록만 먼저 복사해서 설치한다.
# 코드만 바뀌고 package*.json이 그대로면 이 단계는 캐시를 써서 다시 설치하지 않는다.
COPY package.json package-lock.json ./
# npm이 내려받은 패키지를 빌드 사이에 보관하는 공간(캐시)을 붙인다. 백엔드 Dockerfile의 Gradle 캐시와 같은 방식이다.
RUN --mount=type=cache,target=/root/.npm \
    npm ci

COPY . .

# VITE_ 값은 빌드할 때 JS 파일 안에 박힌다. 같은 출처로 백엔드를 부르므로 기본값은 /api다.
# 다른 값이 필요하면 docker build --build-arg VITE_API_BASE_URL=... 로 바꾼다.
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
# Firebase 웹 푸시 설정, CD가 저장소 Variables 값을 넘긴다. 값이 없으면 푸시만 꺼진 채로 빌드된다.
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN
ARG VITE_FIREBASE_PROJECT_ID
ARG VITE_FIREBASE_STORAGE_BUCKET
ARG VITE_FIREBASE_MESSAGING_SENDER_ID
ARG VITE_FIREBASE_APP_ID
ARG VITE_FIREBASE_VAPID_KEY
ENV VITE_FIREBASE_API_KEY=${VITE_FIREBASE_API_KEY} \
    VITE_FIREBASE_AUTH_DOMAIN=${VITE_FIREBASE_AUTH_DOMAIN} \
    VITE_FIREBASE_PROJECT_ID=${VITE_FIREBASE_PROJECT_ID} \
    VITE_FIREBASE_STORAGE_BUCKET=${VITE_FIREBASE_STORAGE_BUCKET} \
    VITE_FIREBASE_MESSAGING_SENDER_ID=${VITE_FIREBASE_MESSAGING_SENDER_ID} \
    VITE_FIREBASE_APP_ID=${VITE_FIREBASE_APP_ID} \
    VITE_FIREBASE_VAPID_KEY=${VITE_FIREBASE_VAPID_KEY}
# 토스페이먼츠 클라이언트 키(API 개별 연동 키 test_ck_/live_ck_). 브라우저에 공개되는 키라 Variables로 넘긴다.
ARG VITE_TOSS_CLIENT_KEY
ENV VITE_TOSS_CLIENT_KEY=${VITE_TOSS_CLIENT_KEY}
RUN npm run build

# 2) 실행 단계: Node와 소스 코드는 버리고 Nginx와 빌드 결과만 담아 이미지를 작게 만든다.
#    Nginx는 짝수 버전(1.30)이 stable, 홀수 버전(1.31)이 mainline이다. 운영에는 stable을 쓴다.
#    nginx/default.conf의 add_header_inherit가 1.29.3부터 있어서 1.30 이상이어야 한다.
FROM nginx:1.30-alpine

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

# ALB 대상 그룹(tg-front)이 80번으로 요청을 보낸다
EXPOSE 80
