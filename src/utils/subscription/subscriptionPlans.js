// 구독 화면이 함께 쓰는 값. 상품·가격·한도는 서버 응답을 쓰고, 여기 숫자는 응답을 받기 전 기본값이다.
export const FREE_PERSONA_LIMIT = 3;
export const PAID_PERSONA_LIMIT = 5;

export const SUBSCRIPTION_PATH = "/my/subscription";
export const PAYMENT_HISTORY_PATH = "/my/subscription/history";
export const PERSONA_PICK_PATH = "/my/subscription/personas";
// 토스 카드 등록창이 끝나면 돌아오는 주소
export const BILLING_SUCCESS_PATH = "/my/subscription/billing/success";
export const BILLING_FAIL_PATH = "/my/subscription/billing/fail";

// 결제 상태 글자. 결제 내역과 영수증이 함께 쓴다.
export const PAYMENT_STATUS_LABELS = { PAID: "결제 완료", FAILED: "결제 실패", CANCELED: "환불 완료" };

/** 유료인지. 서버는 무료·결제 전·실패를 모두 "FREE"로 보낸다. */
export function isPaidStatus(status) {
  return Boolean(status) && status !== "FREE";
}

/** 9900 → "9,900원" */
export function formatPrice(price) {
  return Number.isFinite(price) ? `${price.toLocaleString("ko-KR")}원` : "—";
}

/** 결제 주기 글자. 1개월은 "매달", 12개월은 "매년" */
export function formatCycle(periodMonths) {
  if (periodMonths === 1) return "매달";
  if (periodMonths === 12) return "매년";
  return `${periodMonths}개월마다`;
}

/** 서버 시각(UTC)을 한국 날짜로. "2027-01-22T15:00:00Z" → "2027. 1. 23." */
export function formatKoreanDate(isoText) {
  if (!isoText) return "—";
  const date = new Date(isoText);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });
}
