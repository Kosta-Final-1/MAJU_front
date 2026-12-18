import { useId, useState } from "react";
import DateWheel from "../date/DateWheel.jsx";
import DateWheelGroup from "../date/DateWheelGroup.jsx";
import { MIN_DATE_YEAR } from "../date/dateLimits.js";
import styles from "./BirthdayPicker.module.css";

//현재 날짜 포맷으로 가져오기
const seoulDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function wheelOptions(values, unit, allowEmpty) {
  const options = values.map((value) => ({ value, label: `${value}${unit}` }));
  return allowEmpty ? [{ value: "", label: "미선택" }, ...options] : options;
}

// 같은 시각도 접속한 시간대에 따라 날짜가 달라지므로 한국 시간으로 변환한다.
function getDateInSeoul(date = new Date()) {
  return Object.fromEntries(
    seoulDateFormatter
      .formatToParts(date) //한국기준 시간으로 기준 바꾸기
      .filter(({ type }) => type !== "literal") // 구분자("-") 제거
      //06같은 문자열을 숫자로 바꿔주는 용도 { year: 2026, month: 6, day: 15 }
      .map(({ type, value }) => [type, Number(value)]),
  );
}
// 선택한 월의 마지막 선택 가능 일자 구하기
function getDayLimit(year, month, maxDate) {
  if (!year || !month) return 0;
  if (year === maxDate.year && month === maxDate.month) return maxDate.day;

  // Date의 월 인덱스는 0부터 시작하므로 다음 달의 0일이 선택한 달의 마지막 날이다.
  const endOfMonth = new Date(0);
  endOfMonth.setUTCFullYear(year, month, 0);
  return endOfMonth.getUTCDate();
}

/**
 * defaultValue는 처음 표시할 생일이며 YYYY-MM-DD 또는 null을 받는다.
 * onChange는 { value, isPartial }을 전달한다. 날짜를 다 골라야 value가 채워진다.
 * allowEmpty가 false이면 날짜 선택이 완료된 뒤 미선택 옵션을 숨긴다.
 *
  <BirthdayPicker
    label="내 생일"
    defaultValue={profile.birthday}
    hint="생일은 등록 후 수정할 수 있지만 삭제할 수 없어요."
    allowEmpty={!profile.birthday}
    disabled={isSubmitting}
    onChange={setBirthdaySelection}
  />

  const [birthdaySelection, setBirthdaySelection] = useState({
    value: profile.birthday ?? null, // "YYYY-MM-DD"
    isPartial: false,
  });
 */

/**
 * prop | 타입 | 필수 | 설명
 * defalutValue | string, null | no | 처음 렌더링 할 때 표시할 날짜 "YYYY-MM-DD" 형식
 * onChange | ({value, isParital}) => {} | yes | 연, 월, 일 선택이 바뀔 때 호출
 * label | string | no | 선택기 제목
 * hint | string | no | 선택기 아래 표시할 안내 문구
 * allowEmpty | boolean | no | false이면 날짜를 모두 선택한 뒤 `미선택` 옵션 사라진다.
 * disabled | boolean | no | flase | true면 날짜 선택을 비활성화
 */
export default function BirthdayPicker({
  defaultValue,
  onChange,
  label = "생일",
  hint,
  allowEmpty = true,
  disabled = false,
}) {
  const hintId = useId();
  const [[year, month, day], setParts] = useState(() =>
    defaultValue ? defaultValue.split("-").map(Number) : ["", "", ""],
  );
  const today = getDateInSeoul();
  const yesterday = new Date(0);
  yesterday.setUTCFullYear(today.year, today.month - 1, today.day - 1);
  // 새 생일은 어제까지 선택할 수 있다. 오늘로 저장된 기존 생일은 표시할 수 있게 한다.
  const maxSelectableDate =
    year === today.year && month === today.month && day === today.day
      ? today
      : {
          year: yesterday.getUTCFullYear(),
          month: yesterday.getUTCMonth() + 1,
          day: yesterday.getUTCDate(),
        };

  // Array.from({ length: ... }, (_, index) => ...)는 지정한 개수만큼 값을 만들어요.
  // _는 사용하지 않는 첫 번째 인자이고,
  // index는 0부터 시작해요.
  const years = Array.from(
    { length: maxSelectableDate.year - MIN_DATE_YEAR + 1 },
    (_, index) => maxSelectableDate.year - index,
  );
  // 최소 연도보다 오래된 기존 생일도 수정 화면에 표시한다.
  if (year && year < MIN_DATE_YEAR) years.push(year);
  const months = Array.from(
    { length: year === maxSelectableDate.year ? maxSelectableDate.month : 12 },
    (_, index) => index + 1,
  );
  const days = Array.from(
    { length: getDayLimit(year, month, maxSelectableDate) },
    (_, index) => index + 1,
  );
  const showEmptyOption = allowEmpty || !year || !month || !day;

  const updateParts = (nextYear, nextMonth, nextDay) => {
    setParts([nextYear, nextMonth, nextDay]);
    const isComplete = Boolean(nextYear && nextMonth && nextDay);
    const value = isComplete
      ? [
          String(nextYear).padStart(4, "0"),
          String(nextMonth).padStart(2, "0"),
          String(nextDay).padStart(2, "0"),
        ].join("-")
      : null;
    onChange({ value, isPartial: Boolean(nextYear) && !isComplete });
  };

  // 연도 또는 월이 바뀌면 기존 선택을 가능한 범위까지 낮춘다. 예를 들어 평년의 2월 29일은 28일로 보정한다.
  const changeYear = (nextYear) => {
    const lastMonth = nextYear === maxSelectableDate.year ? maxSelectableDate.month : 12;
    const nextMonth = nextYear && month ? Math.min(month, lastMonth) : "";
    const nextDay =
      nextMonth && day ? Math.min(day, getDayLimit(nextYear, nextMonth, maxSelectableDate)) : "";
    updateParts(nextYear, nextMonth, nextDay);
  };

  const changeMonth = (nextMonth) => {
    const nextDay =
      nextMonth && day ? Math.min(day, getDayLimit(year, nextMonth, maxSelectableDate)) : "";
    updateParts(year, nextMonth, nextDay);
  };

  return (
    <fieldset
      className={styles.picker}
      disabled={disabled}
      aria-describedby={hint ? hintId : undefined}
    >
      <legend>{label}</legend>
      <DateWheelGroup>
        <DateWheel
          label={`${label} 연도`}
          options={wheelOptions(years, "년", showEmptyOption)}
          value={year}
          onChange={changeYear}
          disabled={disabled}
        />
        <DateWheel
          label={`${label} 월`}
          options={wheelOptions(months, "월", showEmptyOption)}
          value={month}
          onChange={changeMonth}
          disabled={disabled || !year}
        />
        <DateWheel
          label={`${label} 일`}
          options={wheelOptions(days, "일", showEmptyOption)}
          value={day}
          onChange={(nextDay) => updateParts(year, month, nextDay)}
          disabled={disabled || !month}
        />
      </DateWheelGroup>
      {hint && (
        <small id={hintId} className={styles.hint}>
          {hint}
        </small>
      )}
    </fieldset>
  );
}
