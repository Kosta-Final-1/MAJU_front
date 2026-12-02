# MAJU 프론트엔드 코드 컨벤션

JavaScript, React, Vite 기준의 팀 합의용 초안이다. `MAJU_front`에서는 `docs/fe-code-convention.md`에 둔다.

## 명명과 포맷

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| 컴포넌트와 JSX 파일 | PascalCase | `ProjectCard.jsx` |
| 함수, 변수, 일반 JS 파일 | camelCase | `fetchProjects`, `projectApi.js` |
| 훅 | `use`로 시작하는 camelCase | `useProjects.js` |
| 모듈의 고정 상수 | UPPER_SNAKE_CASE | `DEFAULT_PAGE_SIZE` |
| 기능 폴더, 이미지 | 폴더 camelCase, 이미지 kebab-case | `projectList/`, `empty-state.svg` |

- 들여쓰기는 공백 2칸, 문자열은 큰따옴표, 문장 끝에는 세미콜론을 사용한다. 한 줄은 100자 안팎을 기준으로 읽기 좋은 위치에서 줄바꿈한다.
- 컴포넌트는 이름 있는 `function`으로 선언한다. 파일의 주 컴포넌트는 기본 내보내기, 여러 유틸리티는 이름 있는 내보내기를 사용한다. 일반 콜백과 유틸 함수는 화살표 함수로 선언한다.
- import는 외부 패키지 → 내부 모듈 → 스타일 순으로 배치한다. 상대 경로의 JS·JSX import에는 확장자를 적는다. JSX 변환을 위한 `React` import와 사용하지 않는 import는 제거한다.
- 재할당이 없으면 `const`, 재할당이 필요하면 `let`을 사용한다. 이벤트 핸들러는 `handleSubmit`, 콜백 prop은 `onSubmit`, 불리언은 `isLoading`처럼 이름을 붙인다.

## 기능 구조와 React

```text
src/
  features/project/
    api/projectApi.js
    components/ProjectCard.jsx
    hooks/useProjects.js
  components/
  assets/
```

- 한 기능에서 쓰는 컴포넌트, API, 훅, CSS는 해당 기능에 둔다. 여러 기능에서 실제로 공유하는 UI는 `src/components/`에 둔다.
- 컴포넌트 스타일은 필요한 경우 `ProjectCard.module.css`에 둔다. 전역 CSS는 리셋과 토큰에 사용한다. 글자와 일반 간격은 `rem`, 1px 테두리처럼 픽셀 크기가 필요한 경우는 `px`를 쓴다.
- 훅은 최상위에서 호출한다. props나 기존 상태에서 계산할 수 있는 값은 렌더링에서 도출한다. 컴포넌트 안에서만 쓰는 상태는 `useState`, 여러 기능이 공유하는 클라이언트 상태는 필요할 때 Redux Toolkit을 사용한다.
- HTTP 호출은 기능의 `api/`로 모은다. Axios 설정을 공유하고, 네트워크 요청이 있는 UI에서 로딩·빈 결과·실패 상태를 처리한다. 리스트에는 안정적인 데이터 ID를 key로 사용하고, 인터랙션에는 용도에 맞는 `button`, `a`, `label`을 쓴다.

## 환경 변수

- 로컬 값은 `.env`에 입력한다. 환경별 값이 필요하면 `.env.development`, `.env.production`, 개인 덮어쓰기는 `.env.local`을 사용한다. 기존 `.gitignore`의 `.env`와 `.env.*` 제외 규칙을 유지하고, 공개 가능한 예시만 `.env.example`에 커밋한다.
- 브라우저에서 읽는 값은 `VITE_` 접두어를 붙이고 `import.meta.env.VITE_API_BASE_URL`처럼 읽는다. 이 값은 빌드 결과에 포함되므로 비밀 키, 토큰, 비밀번호를 넣지 않는다. 배포 값은 빌드 환경에서 공급한다.

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

## 검증과 CodeRabbit

- PR 전에 `npm ci`, `npm run lint`, `npm run build`를 실행한다. 현재 ESLint의 React Hooks 및 React Refresh 규칙을 유지한다. 포맷 자동화가 필요해지면 팀 규칙에 맞춘 Prettier를 개발 의존성으로 추가한다. 기능 테스트 도구는 핵심 폼이나 상태 전환의 회귀 검증이 필요할 때 Vitest와 React Testing Library 도입을 검토한다.
- CodeRabbit을 GitHub 저장소에 연결한 뒤 아래 예시를 루트 `.coderabbit.yaml`에 적용한다. PR 작성자는 변경 내용과 검증 결과를 적고, 팀 리뷰어가 동작과 자동 리뷰 지적을 확인한다.

```yaml
version: 2
language: ko-KR
reviews:
  auto_review:
    enabled: true
  path_instructions:
    - path: 'src/**/*.{js,jsx}'
      instructions: |
        docs/fe-code-convention.md를 기준으로 리뷰한다.
        Hooks 규칙 위반, 비동기 요청의 실패 처리 누락, 접근성 문제를 우선 확인한다.
    - path: '**/*'
      instructions: |
        비밀값이 커밋되거나 VITE_ 변수로 브라우저에 노출되는지 확인한다.
```

[모아온 FE 컨벤션](https://github.com/woowacourse-teams/2025-moaon/blob/develop/docs/fe-code-convention.md) · [Vite 환경 변수 문서](https://vite.dev/guide/env-and-mode) · [CodeRabbit 설정 문서](https://docs.coderabbit.ai/reference/configuration)
