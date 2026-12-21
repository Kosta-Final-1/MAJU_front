/**
 * 기억일 폼 값을 백엔드 요청 모양으로 바꾼다.
 * 백엔드는 연도·오래전/먼훗날 중 하나, 월·계절 중 하나만 받는다. 고른 쪽만 보내고 나머지는 null로 보낸다.
 * 일(day)이 null이면 "언젠가"다.
 */
export const toMemoryRequest = ({ title, date, categories, content }) => ({
  title: title.trim(),
  year: date.yearApprox ? null : date.year,
  yearApprox: date.yearApprox,
  month: date.season ? null : date.month,
  season: date.season,
  day: date.isSomeday ? null : date.day,
  categories,
  content: content.trim() || null,
});
