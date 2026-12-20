/**
 * 기억일 상세 응답(MemoryDetailResponse)을 등록 폼 모양으로 바꾼다. 수정 화면을 채울 때 쓴다.
 * 응답은 연도 대신 yearApprox, 월 대신 season, 일 대신 null("언젠가")이 올 수 있다.
 * 그 칸의 숫자 목록은 막히지만 값은 있어야 해서, 비어 있으면 오늘 날짜 숫자로 채워 둔다.
 */
export const toMemoryForm = (detail, today = new Date()) => ({
  title: detail.title ?? "",
  date: {
    year: detail.year ?? today.getFullYear(),
    month: detail.month ?? today.getMonth() + 1,
    day: detail.day ?? today.getDate(),
    yearApprox: detail.yearApprox ?? null,
    season: detail.season ?? null,
    isSomeday: detail.day == null,
  },
  categories: [...(detail.categories ?? [])],
  content: detail.content ?? "",
});
