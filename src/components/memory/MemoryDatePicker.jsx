import { useRef } from "react";
import DateWheel from "../date/DateWheel.jsx";
import DateWheelGroup from "../date/DateWheelGroup.jsx";
import { MIN_DATE_YEAR } from "../date/dateLimits.js";
import styles from "./MemoryDatePicker.module.css";

// 최대 선택 년도
const MAX_MEMORY_YEAR = 2099;
// 대략적인 년도
const approximateYears = [
  { value: "LONG_AGO", label: "오래 전" },
  { value: "FAR_FUTURE", label: "먼 훗날" },
];
// 대략적인 월
const seasons = [
  { value: "SPRING", label: "봄" },
  { value: "SUMMER", label: "여름" },
  { value: "AUTUMN", label: "가을" },
  { value: "WINTER", label: "겨울" },
];
// 대략적인 일
const someday = { value: "SOMEDAY", label: "언젠가" };

// 시작 값부터 지정한 개수만큼 DateWheel 선택지를 만든다.
// count생성할 배열 갯수, unit 뒤에 붙일 단위 "년" | "월" | "일", start 시작값
const numberedOptions = (count, unit, start = 1) =>
  // length속성이 있는 유사 배열 객체를 받아 count개의 요소를 만드는 방식
  Array.from({ length: count }, (_, index) => {
    const value = start + index;
    return { value, label: `${value}${unit}` }; //value: 2008|12, label은 2008년 | 12월
  });
// MIN_DATE_YEAR부터 MAX_MEMORY_YEAR - MIN_DATE_YEAR + 1의 갯수만큼 생성 뒤에 년 붙인다.
const years = numberedOptions(MAX_MEMORY_YEAR - MIN_DATE_YEAR + 1, "년", MIN_DATE_YEAR);
const months = numberedOptions(12, "월");

//년도의 최소, 최대를 벗어나지 않게 하기 위함.
const clampYear = (year) => Math.max(MIN_DATE_YEAR, Math.min(year, MAX_MEMORY_YEAR));

//day의 최대 일수를 지정하는 함수
function getDayLimit(year, month) {
  if (month === null) return 31;
  const endOfMonth = new Date(0);
  // 연도 미상일 때는 윤년을 기준으로 2월 29일까지 허용한다.
  endOfMonth.setUTCFullYear(year ?? 2000, month, 0);
  return endOfMonth.getUTCDate();
}

/**
 * 이렇게 만들었을 때
  const [date,setDate] =useState({
    year: null,
    yearApprox: "FAR_FUTURE",
    month: null,
    season: "SUMMER",
    day: null,
  })
 * 사용예시
  <MemoryDatePicker value={date} onChange={setDate} />;
 */
export default function MemoryDatePicker({ value, onChange, disabled = false }) {
  const { year, yearApprox, month, season, day } = value;
  // xxxPosition 이전 선택했던 year, month, day을 저장하기 위함.
  const today = new Date();
  const yearPosition = useRef(clampYear(year ?? today.getFullYear()));
  const monthPosition = useRef(month ?? today.getMonth() + 1);
  const dayPosition = useRef(day ?? today.getDate());

  const changeYear = (option) => {
    // 이번 선택을 반영한 값, number타입이면 option 저장 아니면(대략적인거면) null
    const nextYear = typeof option === "number" ? option : null;
    // 대략적인 일자를 선택할 때 저장
    if (nextYear === null && year !== null) yearPosition.current = clampYear(year);
    onChange({
      ...value,
      year: nextYear,
      yearApprox: nextYear === null ? option : null,
      day: day === null ? null : Math.min(day, getDayLimit(nextYear, month)),
    });
  };

  const changeMonth = (option) => {
    const nextMonth = typeof option === "number" ? option : null;
    if (nextMonth === null && month !== null) monthPosition.current = month;
    onChange({
      ...value,
      month: nextMonth,
      season: nextMonth === null ? option : null,
      day: day === null ? null : Math.min(day, getDayLimit(year, nextMonth)),
    });
  };

  const changeDay = (option) => {
    if (option === someday.value && day !== null) dayPosition.current = day;
    onChange({ ...value, day: option === someday.value ? null : option });
  };
  const dayLimit = getDayLimit(year, month);
  const approximateYear = approximateYears.find((option) => option.value === yearApprox);
  const approximateMonth = seasons.find((option) => option.value === season);
  let yearOptions = years;
  if (year !== null && year < MIN_DATE_YEAR) {
    yearOptions = [{ value: year, label: `${year}년` }, ...years];
  } else if (year > MAX_MEMORY_YEAR) {
    yearOptions = [...years, { value: year, label: `${year}년` }];
  }

  return (
    <fieldset className={styles.picker} disabled={disabled}>
      <legend>날짜</legend>
      <DateWheelGroup
        shortcuts={
          <div className={styles.shortcuts}>
            <div className={styles.periods}>
              {approximateYears.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={yearApprox === option.value}
                  onClick={() =>
                    changeYear(yearApprox === option.value ? yearPosition.current : option.value)
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className={styles.seasons}>
              {seasons.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={season === option.value}
                  onClick={() =>
                    changeMonth(season === option.value ? monthPosition.current : option.value)
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={day === null}
              onClick={() =>
                changeDay(day === null ? Math.min(dayPosition.current, dayLimit) : someday.value)
              }
            >
              {someday.label}
            </button>
          </div>
        }
      >
        <DateWheel
          label="기억 연도"
          options={approximateYear ? [approximateYear] : yearOptions}
          value={year ?? yearApprox}
          onChange={changeYear}
          disabled={disabled || Boolean(approximateYear)}
        />
        <DateWheel
          label="기억 월 또는 계절"
          options={approximateMonth ? [approximateMonth] : months}
          value={month ?? season}
          onChange={changeMonth}
          disabled={disabled || Boolean(approximateMonth)}
        />
        <DateWheel
          label="기억 일"
          options={day === null ? [someday] : numberedOptions(dayLimit, "일")}
          value={day ?? someday.value}
          onChange={changeDay}
          disabled={disabled || day === null}
        />
      </DateWheelGroup>
      <small className={styles.hint}>
        휠을 움직여 날짜를 고르고, 정확히 모르면 위 버튼을 눌러요.
      </small>
    </fieldset>
  );
}
