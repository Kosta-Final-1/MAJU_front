import DateWheel from "../date/DateWheel.jsx";
import DateWheelGroup from "../date/DateWheelGroup.jsx";
import { daysInMonth, memoryDateText } from "../../utils/memory/memoryDate.js";
import { SEASON_OPTIONS, SOMEDAY_LABEL, YEAR_APPROX_OPTIONS } from "../../utils/memory/memoryOptions.js";
import styles from "./MemoryDays.module.css";

const FIRST_YEAR = 1900;
const FUTURE_YEARS = 30;

// start부터 end까지를 휠에 넣을 { value, label } 배열로 만든다.
const wheelOptions = (start, end, unit) =>
  Array.from({ length: end - start + 1 }, (_, index) => ({ value: start + index, label: `${start + index}${unit}` }));

/** 대략적인 날짜 버튼 하나다. 이미 고른 것을 다시 누르면 풀린다. */
function Shortcut({ label, isOn, onClick }) {
  return (
    <button type="button" className={styles.shortcut} aria-pressed={isOn} onClick={onClick}>
      {label}
    </button>
  );
}

/**
 * 기억일 날짜를 고른다. 연·월·일은 휠을 돌려 고르고, 정확히 모르면 구분선 위 버튼으로 대신한다.
 * 연도 대신 "오래 전/먼 훗날", 월 대신 "봄~겨울", 일 대신 "언젠가"를 고를 수 있다. 고른 칸의 휠은 막힌다.
 */
export default function MemoryDatePicker({ date, onChange }) {
  const lastYear = new Date().getFullYear() + FUTURE_YEARS;
  const lastDay = date.season ? 31 : daysInMonth(date.yearApprox ? null : date.year, date.month);
  const dateText = memoryDateText(date);
  // 버튼 key를 받아서, 이미 고른 것이면 풀고 아니면 고른다.
  const toggle = (field, key) => () => onChange(field, date[field] === key ? null : key);
  const renderShortcuts = (field, options) =>
    options.map(({ key, label }) => (
      <Shortcut key={key} label={label} isOn={date[field] === key} onClick={toggle(field, key)} />
    ));

  const shortcuts = (
    <div className={styles.shortcuts}>
      <div>{renderShortcuts("yearApprox", YEAR_APPROX_OPTIONS)}</div>
      <div className={styles.seasons}>{renderShortcuts("season", SEASON_OPTIONS)}</div>
      <div>
        <Shortcut label={SOMEDAY_LABEL} isOn={date.isSomeday} onClick={() => onChange("isSomeday", !date.isSomeday)} />
      </div>
    </div>
  );

  return (
    <section className={styles.section} aria-label="날짜">
      <h2 className={styles.subTitle}>
        날짜 *
        <span key={dateText} className={styles.swap}>
          {dateText}
        </span>
      </h2>
      <div className={`${styles.panel} ${styles.date}`}>
        <DateWheelGroup shortcuts={shortcuts}>
          <DateWheel
            label="연도"
            options={wheelOptions(FIRST_YEAR, lastYear, "년")}
            value={date.year}
            onChange={(year) => onChange("year", year)}
            disabled={Boolean(date.yearApprox)}
          />
          <DateWheel
            label="월"
            options={wheelOptions(1, 12, "월")}
            value={date.month}
            onChange={(month) => onChange("month", month)}
            disabled={Boolean(date.season)}
          />
          <DateWheel
            label="일"
            options={wheelOptions(1, lastDay, "일")}
            value={date.day}
            onChange={(day) => onChange("day", day)}
            disabled={date.isSomeday}
          />
        </DateWheelGroup>
      </div>
      <p className={styles.dateHint}>정확히 모르면 위 버튼을 눌러요</p>
    </section>
  );
}
