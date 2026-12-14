const SEOUL_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const MILLISECONDS_PER_DAY = 86_400_000;

const calendarDate = (date) => {
  const parts = SEOUL_DATE_FORMAT.formatToParts(date);
  const fields = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return Date.UTC(Number(fields.year), Number(fields.month) - 1, Number(fields.day));
};

export const formatDaysTogether = (startedAt, now = new Date()) => {
  if (!startedAt) return "—";

  const start = new Date(startedAt);
  if (!Number.isFinite(start.getTime())) return "—";

  const elapsedDays = (calendarDate(now) - calendarDate(start)) / MILLISECONDS_PER_DAY;
  return elapsedDays >= 0 ? `D+${elapsedDays}` : "—";
};
