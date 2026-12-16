import { useId, useState } from "react";
import BirthdayWheel from "./BirthdayWheel.jsx";
import styles from "./BirthdayPicker.module.css";

const seoulDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function getTodayInSeoul() {
  return Object.fromEntries(
    seoulDateFormatter
      .formatToParts(new Date())
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, Number(value)]),
  );
}

function getDayLimit(year, month, today) {
  if (!year || !month) return 0;
  if (year === today.year && month === today.month) return today.day;

  const endOfMonth = new Date(0);
  endOfMonth.setUTCFullYear(year, month, 0);
  return endOfMonth.getUTCDate();
}

/**
 * 사용 방법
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
  const today = getTodayInSeoul();
  const years = Array.from({ length: today.year }, (_, index) => today.year - index);
  const months = Array.from(
    { length: year === today.year ? today.month : 12 },
    (_, index) => index + 1,
  );
  const days = Array.from({ length: getDayLimit(year, month, today) }, (_, index) => index + 1);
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

  const changeYear = (nextYear) => {
    const lastMonth = nextYear === today.year ? today.month : 12;
    const nextMonth = nextYear && month ? Math.min(month, lastMonth) : "";
    const nextDay = nextMonth && day ? Math.min(day, getDayLimit(nextYear, nextMonth, today)) : "";
    updateParts(nextYear, nextMonth, nextDay);
  };

  const changeMonth = (nextMonth) => {
    const nextDay = nextMonth && day ? Math.min(day, getDayLimit(year, nextMonth, today)) : "";
    updateParts(year, nextMonth, nextDay);
  };

  return (
    <fieldset
      className={styles.picker}
      disabled={disabled}
      aria-describedby={hint ? hintId : undefined}
    >
      <legend>{label}</legend>
      <div className={styles.columns}>
        <BirthdayWheel
          label={`${label} 연도`}
          unit="년"
          values={years}
          value={year}
          onChange={changeYear}
          allowEmpty={showEmptyOption}
          disabled={disabled}
        />
        <BirthdayWheel
          label={`${label} 월`}
          unit="월"
          values={months}
          value={month}
          onChange={changeMonth}
          allowEmpty={showEmptyOption}
          disabled={disabled || !year}
        />
        <BirthdayWheel
          label={`${label} 일`}
          unit="일"
          values={days}
          value={day}
          onChange={(nextDay) => updateParts(year, month, nextDay)}
          allowEmpty={showEmptyOption}
          disabled={disabled || !month}
        />
      </div>
      {hint && (
        <small id={hintId} className={styles.hint}>
          {hint}
        </small>
      )}
    </fieldset>
  );
}
