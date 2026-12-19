// 구독 화면이 함께 쓰는 값. 구독·결제 API가 없어서 모든 회원을 무료로 보고, 가격은 정해질 때까지 "미정"으로 둔다.
export const FREE_PERSONA_LIMIT = 3;
export const PAID_PERSONA_LIMIT = 5;

export const SUBSCRIPTION_PATH = "/my/subscription";
export const PAYMENT_HISTORY_PATH = "/my/subscription/history";
export const PERSONA_PICK_PATH = "/my/subscription/personas";

export const PLANS = [
  { id: "monthly", name: "월간 구독", price: "가격 미정", cycle: "매달" },
  { id: "yearly", name: "연간 구독", price: "가격 미정", cycle: "매년" },
];
