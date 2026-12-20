import { MEMORY_TAG, SEASON_OPTIONS, SOMEDAY_LABEL, YEAR_APPROX_OPTIONS } from "./memoryOptions.js";

const labelOf = (options, key) => options.find((option) => option.key === key)?.label ?? "";

// 계절을 순서 숫자로 바꾼다. 같은 해 안에서 지난 날인지 비교할 때 쓴다.
const seasonIndex = (key) => SEASON_OPTIONS.findIndex((option) => option.key === key);
const seasonOfMonth = (month) => (month <= 2 || month === 12 ? 3 : Math.floor((month - 3) / 3));

/** 그 달의 마지막 날을 돌려준다. 연도를 모르면 2월이 29일까지 있는 해(2000년)로 센다. */
export const daysInMonth = (year, month) => new Date(year ?? 2000, month, 0).getDate();

/**
 * 날짜 입력을 화면 글자로 만든다. 예: "1995년 6월 3일", "오래 전 봄 언젠가"
 * date는 { year, month, day, yearApprox, season, isSomeday }이다. yearApprox·season은 고르지 않았으면 null이다.
 */
export const memoryDateText = ({ year, month, day, yearApprox, season, isSomeday }) => {
  const yearText = yearApprox ? labelOf(YEAR_APPROX_OPTIONS, yearApprox) : `${year}년`;
  const monthText = season ? labelOf(SEASON_OPTIONS, season) : `${month}월`;
  const dayText = isSomeday ? SOMEDAY_LABEL : `${day}일`;
  return `${yearText} ${monthText} ${dayText}`;
};

/** 입력 중인 날짜의 태그를 정한다. 정확한 날짜면 "기억일", 아니면 오늘보다 앞인지 뒤인지로 고른다. */
export const memoryDateTag = (date, today = new Date()) => {
  const { year, month, day, yearApprox, season, isSomeday } = date;
  if (!yearApprox && !season && !isSomeday) return MEMORY_TAG.EXACT;
  if (yearApprox) return yearApprox === "LONG_AGO" ? MEMORY_TAG.PAST : MEMORY_TAG.FUTURE;
  // 연도는 숫자다. 연도 → 월(또는 계절) → 일 순서로 오늘과 비교한다.
  let diff = year - today.getFullYear();
  if (diff === 0) {
    diff = season
      ? seasonIndex(season) - seasonOfMonth(today.getMonth() + 1)
      : month - (today.getMonth() + 1);
  }
  if (diff === 0 && !season && !isSomeday) diff = day - today.getDate();
  return diff < 0 ? MEMORY_TAG.PAST : MEMORY_TAG.FUTURE;
};

/**
 * 목록 응답(MemorySummaryResponse)의 태그를 정한다. 응답에는 date 글자와 exactDate만 있다.
 * 대략적인 날짜는 "오래전 …", "먼 훗날 …", "1995년 봄 언젠가"처럼 온다.
 */
export const summaryTag = ({ exactDate, date }, today = new Date()) => {
  if (exactDate) return MEMORY_TAG.EXACT;
  if (date.startsWith("오래전")) return MEMORY_TAG.PAST;
  if (date.startsWith("먼 훗날")) return MEMORY_TAG.FUTURE;
  const year = Number.parseInt(date, 10);
  return year < today.getFullYear() ? MEMORY_TAG.PAST : MEMORY_TAG.FUTURE;
};

/** 목록 응답의 날짜 글자를 화면 글자로 바꾼다. "2026-03-01" → "2026년 3월 1일", "오래전" → "오래 전" */
export const summaryDateText = ({ exactDate, date }) => {
  if (!exactDate) return date.replace(/^오래전/, "오래 전");
  const [year, month, day] = date.split("-").map(Number);
  return `${year}년 ${month}월 ${day}일`;
};
