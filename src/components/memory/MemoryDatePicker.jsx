import { daysInMonth } from "../../utils/memory/memoryDate.js";
import { SEASON_OPTIONS, SOMEDAY_LABEL, YEAR_APPROX_OPTIONS } from "../../utils/memory/memoryOptions.js";
import styles from "./Memory.module.css";

const FIRST_YEAR = 1900;
const FUTURE_YEARS = 30;

// [start, start+1, ..., end] 배열을 만든다. 고르기 목록을 그릴 때 쓴다.
const range = (start, end) => Array.from({ length: end - start + 1 }, (_, index) => start + index);

/** 대략적인 날짜 버튼 하나다. 이미 고른 것을 다시 누르면 풀린다. */
function ApproxButton({ label, isOn, onClick }) {
  return (
    <button
      type="button"
      className={isOn ? styles.approxOn : styles.approx}
      aria-pressed={isOn}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

/**
 * 기억일 날짜를 고른다. 연·월·일은 목록에서 고르고, 정확히 모르면 위 버튼으로 대신한다.
 * 연도 대신 "오래 전/먼 훗날", 월 대신 "봄~겨울", 일 대신 "언젠가"를 고를 수 있다. 고른 칸의 목록은 막힌다.
 */
export default function MemoryDatePicker({ date, onChange }) {
  const lastYear = new Date().getFullYear() + FUTURE_YEARS;
  const lastDay = date.season ? 31 : daysInMonth(date.yearApprox ? null : date.year, date.month);
  // 버튼 key를 받아서, 이미 고른 것이면 풀고 아니면 고른다.
  const toggle = (field, key) => () => onChange(field, date[field] === key ? null : key);

  return (
    <fieldset className={styles.datePicker}>
      <legend className={styles.label}>날짜 *</legend>
      <div className={styles.dateGrid}>
        <div className={styles.approxColumn}>
          {YEAR_APPROX_OPTIONS.map((option) => (
            <ApproxButton
              key={option.key}
              label={option.label}
              isOn={date.yearApprox === option.key}
              onClick={toggle("yearApprox", option.key)}
            />
          ))}
        </div>
        <div className={styles.seasonGrid}>
          {SEASON_OPTIONS.map((option) => (
            <ApproxButton
              key={option.key}
              label={option.label}
              isOn={date.season === option.key}
              onClick={toggle("season", option.key)}
            />
          ))}
        </div>
        <ApproxButton
          label={SOMEDAY_LABEL}
          isOn={date.isSomeday}
          onClick={() => onChange("isSomeday", !date.isSomeday)}
        />
        <select
          className={styles.select}
          aria-label="연도"
          value={date.year}
          disabled={Boolean(date.yearApprox)}
          onChange={(event) => onChange("year", Number(event.target.value))}
        >
          {range(FIRST_YEAR, lastYear).map((year) => (
            <option key={year} value={year}>
              {year}년
            </option>
          ))}
        </select>
        <select
          className={styles.select}
          aria-label="월"
          value={date.month}
          disabled={Boolean(date.season)}
          onChange={(event) => onChange("month", Number(event.target.value))}
        >
          {range(1, 12).map((month) => (
            <option key={month} value={month}>
              {month}월
            </option>
          ))}
        </select>
        <select
          className={styles.select}
          aria-label="일"
          value={date.day}
          disabled={date.isSomeday}
          onChange={(event) => onChange("day", Number(event.target.value))}
        >
          {range(1, lastDay).map((day) => (
            <option key={day} value={day}>
              {day}일
            </option>
          ))}
        </select>
      </div>
      <p className={styles.hint}>목록에서 고르고, 정확히 모르면 위 버튼을 눌러요</p>
    </fieldset>
  );
}
