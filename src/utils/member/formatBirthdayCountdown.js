const SEOUL_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const MILLISECONDS_PER_DAY = 86_400_000;

// 지금 서울 날짜의 연·월·일을 숫자로 꺼낸다. formatDaysTogether와 같은 기준이다.
const seoulToday = (now) => {
  const fields = Object.fromEntries(SEOUL_DATE_FORMAT.formatToParts(now).map(({ type, value }) => [type, value]));
  return { year: Number(fields.year), month: Number(fields.month), day: Number(fields.day) };
};

/**
 * 다음 생일까지 남은 날을 "D-n"으로 만든다. 오늘이 생일이면 "D-day", 생일이 없으면 null이다.
 * birthday는 "1995-06-03" 모양이다. 2월 29일 생일은 윤년이 아닌 해에 3월 1일로 센다(Date가 알아서 넘긴다).
 */
export const formatBirthdayCountdown = (birthday, now = new Date()) => {
  if (!birthday) return null;
  const [, month, day] = birthday.split("-").map(Number);
  if (!month || !day) return null;

  const today = seoulToday(now);
  const todayUtc = Date.UTC(today.year, today.month - 1, today.day);
  let next = Date.UTC(today.year, month - 1, day);
  if (next < todayUtc) next = Date.UTC(today.year + 1, month - 1, day);

  const days = (next - todayUtc) / MILLISECONDS_PER_DAY;
  return days === 0 ? "D-day" : `D-${days}`;
};
