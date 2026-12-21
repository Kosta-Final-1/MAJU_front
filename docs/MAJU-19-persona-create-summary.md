# MAJU-19 페르소나 만들기 1단계(기본정보) 작업 요약

- 브랜치: `feat/MAJU-19-persona-create` (기준: `dev`)
- 정리한 날: 2026-12-18

## 목표

페르소나 만들기의 1단계 화면(`/personas/new`)을 만든다. 이름·호칭·관계·성격을 입력하고 "다음"을 누르면 초안을 저장하고 2단계로 간다. 2단계에서 "이전"으로 돌아오면(`/personas/drafts/:personaId/step/1`) 저장한 값을 다시 채우고, 고친 내용은 같은 초안에 저장한다.

## 진행 순서와 커밋

| 단계 | 내용 | 커밋 |
|---|---|---|
| 1 | 페르소나 API 함수 추가 | `b148a02` |
| 2 | 기본정보 화면 뼈대 | `4a4810c` |
| 3 | 관계·성격 칩 불러오기 | `c2c79f0` |
| 4 | 입력 검증 (`useBasicInfoForm`, `validateBasicInfo`) | `05d283c` |
| 5 | 와이어프레임 맞추기: 칩 묶음 접기·펼치기, 하나만 열림 | `f7f4341` |
| - | 커밋 훅 실행 권한(644 → 755) | `11003a2` |
| 6 | "다음" → 초안 만들기(POST) → step/2 이동 | `e9531c6` |
| 7 | step/1로 돌아왔을 때 초안 복원 + 수정 저장(PATCH) | `0b131da` |
| 7 fix | 초안 PATCH에 말투·배경도 함께 보내 지워지지 않게 함 | `24fb9b4` |
| 7-1a | 성격 직접 입력: 입력 + "추가" → 칩 | `1b3fa8d` |
| 7-1b | 관계 직접 입력: "관계 이름" 입력칸 하나 | `f4b886b` |
| 8 | 30줄 정리 + 없는 초안(404) "새로 만들기" | 커밋 전 |
| 8 | `dev` 머지(충돌 해결) → lint·build·확인 → PR | 남음 |

## 지금 커밋하지 않은 작업 (8단계 ①)

동작은 그대로 두고 파일을 나눴다. 새로 생긴 동작은 404 버튼 하나다.

| 파일 | 역할 |
|---|---|
| `hooks/persona/usePersonaBasicInfo.js` | 카테고리 → 초안 → 폼 → 저장 훅 연결과 `handleSubmit` |
| `components/persona/BasicInfoCard.jsx` | 이름·호칭 카드 (`TextField` 두 번) |
| `components/persona/CategorySection.jsx` | 관계·성격 묶음과 펼침 상태(`openGroup`) |
| `components/persona/ChipGroupHeader.jsx`, `ChipList.jsx` | 칩 묶음의 머리줄과 칩 줄 |
| `components/persona/StatusMessage.jsx` | 불러오는 중·실패 안내 (4곳에서 같이 씀) |
| `components/persona/StepFooter.jsx` | 실패 문구 + 이전/다음 버튼 |
| `utils/persona/buildChips.js` | 목록 칩 + 목록에 없는 고른 이름을 칩으로 |
| `hooks/persona/useDraftPersona.js` | `isNotFound`(404) 추가 → "새로 만들기"로 `/personas/new` |

결과: `PersonaBasicInfo.jsx` 203줄 → 89줄, `CategoryChipGroup.jsx` 151줄 → 77줄.

## 주요 설계 결정

### 저장 흐름
```
/personas/new                → 빈 폼 → "다음" → POST            → /personas/drafts/{id}/step/2
/personas/drafts/{id}/step/1 → GET으로 채움 → "다음" → PATCH → /personas/drafts/{id}/step/2
```
- 저장 훅 `useSaveBasicInfo(personaId)`가 id가 있으면 PATCH, 없으면 POST를 고른다.
- 중복 클릭은 `useRef`로 바로 막고, 버튼 `disabled`로 한 번 더 막는다. state는 다시 그린 뒤에야 바뀌어서 빠른 두 번 클릭을 못 막는다.
- 이동은 `navigate(..., { replace: true })`. 뒤로 가기로 빈 새 폼에 돌아가 초안을 또 만들지 않게 한다.

### 초안 PATCH는 폼 전체를 덮어쓴다
- `PATCH /personas/drafts/{id}`는 `PersonaCreateRequest`를 받고, `PersonaInfo.updateFrom`이 6칸을 모두 덮어쓴다. 안 보낸 칸은 비워진다.
- 설정 화면용 `PATCH /personas/{id}`(`PersonaUpdateRequest`, null은 안 바꿈)와 다르다.
- 그래서 1단계 화면에 없는 말투·배경도 폼에 들고 있다가 그대로 돌려보낸다.

### 폼 ⇄ 요청 변환
- `toPersonaRequest`: 칩 배열 → 콤마 문자열(`CHIP_SEPARATOR`), 문자열은 `trim()`.
- `toBasicInfoForm`: 콤마 문자열 → 칩 배열, `null` → 빈 값.
- 초안은 `useEffectEvent`로 감싼 `onLoad`에서 폼에 채운다. 의존성은 `[personaId, attempt]`.
- 불러오는 동안이나 실패했을 때는 폼을 숨긴다. 빈 폼으로 저장하면 초안을 빈 값으로 덮어쓰기 때문이다.

### 직접 입력
| | 관계 | 성격 |
|---|---|---|
| 모양 | "관계 이름 *" 입력칸 하나 | 입력 + "추가" → 칩이 늘어남 |
| 폼 값 | `customRelationship`, `isCustomRelationship` (배열과 따로) | `personalities` 배열에 그대로 추가 |
| 복원 | 목록에 없는 첫 이름을 입력칸으로 옮김 (그래서 카테고리를 받은 뒤 초안을 불러옴) | `buildChips`가 목록 밖 이름을 칩으로 그림 |
- 검사(`validateCustomChip`): 빈 값, 쉼표, 30자 초과, 중복을 막는다. 쉼표는 저장할 때 구분자라서 막는다.
- 성격 입력칸은 form 안에 있어서 Enter를 `preventDefault`하지 않으면 "다음"이 눌린다.
- 관계 묶음이 접혀 있으면 직접 입력 에러를 묶음 아래에 대신 보여준다.

## 겪은 문제

| 문제 | 원인 | 해결 |
|---|---|---|
| 관계·성격 칩이 비어서 "다음"으로 못 넘어감 | 공용 DB `persona_categories`에 데이터가 없었다 | 시드 SQL을 `INSERT ... WHERE NOT EXISTS`로 다시 넣었다 (사라진 이유는 팀 확인 필요) |
| 1단계로 돌아와 저장하면 말투가 지워질 수 있었음 | 초안 PATCH를 설정 화면 PATCH와 헷갈려 4칸만 보냈다 | 6칸을 모두 보내도록 고쳤다 (`24fb9b4`) |
| 📷 아이콘이 두 번 보임 | `aria-hidden` 아이콘과 라벨에 둘 다 넣었다 | 라벨에서 뺐다 |
| 폼을 삼항 연산자로 감싸자 파싱 에러 | JSX 주석이 `<form>`과 형제 요소가 됐다 | 주석 위치를 옮겼다 |
| `validateBasicInfo` ↔ `validateCustomChip` 순환 import | `countCharacters`를 서로 가져다 썼다 | `countCharacters.js`로 분리했다 |

## 이번 범위에서 뺀 것

- **사진 등록**: 웹은 `<input type="file">`로 충분해서 권한 팝업은 필요 없다. 백엔드 `Persona.imageId`가 `UUID`라 이미지 id(`Long`)와 안 맞고, DTO에 `imageId`가 없다. 새 티켓으로 백엔드부터 고친다.
- **2단계 말투 화면**: 새 지라 티켓. 초안 PATCH(폼 전체)로 `speechStyle`·`backgroundRules`를 저장한다. `CategoryChipGroup`, `PersonaStepHeader`, `StepFooter`를 다시 쓸 수 있다.
- **"✓ 자동 저장 중" 배지**: 자동 저장이 생기는 2단계부터 의미가 있다.

## 남은 일

1. 8단계 ① 커밋 (30줄 정리 + 404 버튼)
   - 정할 것: 주소의 id가 숫자가 아니면(`/drafts/{1}`) 요청 없이 "찾을 수 없어요"로 보낼지 (지금은 400 → "다시 시도")
2. `dev` 머지 — 충돌 2곳
   - `src/api/persona/personaApi.js`: dev(MAJU-15)도 같은 파일을 만들었다 → `getPersonaCount`를 합쳐 함수 6개로
   - `src/App.jsx`: dev(MAJU-11)의 `<RequireAuth>` 안에 페르소나 경로 두 개를 넣는다
3. lint·build·브라우저 확인 → push → PR
4. 확인 필요: 공용 DB 카테고리 데이터가 왜 사라졌는지 팀에 묻기

## 노션

- [MAJU-19 작업 페이지](https://app.notion.com/p/438fc6aadf208128b179cc804bce0f4f)
- 단계별: [6단계](https://app.notion.com/p/43afc6aadf2081769f6ed732064df7b4) · [7단계](https://app.notion.com/p/43afc6aadf2081a2a643fc741f9dc697) · [7-1a](https://app.notion.com/p/43afc6aadf208173aca8e8d627a87599) · [7-1b](https://app.notion.com/p/43afc6aadf20810faaacd8f03d645d36)
- [핵심 개념 Q&A](https://app.notion.com/p/439fc6aadf208162bfd8f6383d6c1798) · [🛠 트러블슈팅](https://app.notion.com/p/438fc6aadf2081afa53be960e31e0acb)
