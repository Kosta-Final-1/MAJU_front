// 백엔드 enum 이름과 화면 글자를 짝지은 값이다. 요청에는 key를, 화면에는 label을 쓴다.
export const YEAR_APPROX_OPTIONS = [
  { key: "LONG_AGO", label: "오래 전" },
  { key: "FAR_FUTURE", label: "먼 훗날" },
];

export const SEASON_OPTIONS = [
  { key: "SPRING", label: "봄" },
  { key: "SUMMER", label: "여름" },
  { key: "AUTUMN", label: "가을" },
  { key: "WINTER", label: "겨울" },
];

export const SOMEDAY_LABEL = "언젠가";

// "어떤 날인가요?" 기본 칩이다. 백엔드 MemoryCategory의 화면 글자와 같다. 서버에는 이 글자 그대로 보낸다.
export const MEMORY_CATEGORY_NAMES = [
  "일상",
  "기념",
  "이별",
  "약속",
  "축하",
  "감사",
  "비밀",
  "후회",
  "흑역사",
  "전환점",
];

export const MEMORY_CATEGORY_MAX = 3;
export const MEMORY_TITLE_MAX_LENGTH = 10;
export const MEMORY_CONTENT_MAX_LENGTH = 100;

// 카드 왼쪽 위 태그 글자다. 정확한 날짜면 "기억일", 아니면 지난 날인지 앞날인지로 나눈다.
export const MEMORY_TAG = { EXACT: "기억일", PAST: "오래 전", FUTURE: "먼 훗날" };
