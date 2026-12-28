import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";

// 결제·환불 요청은 서버가 토스 응답을 65초까지 기다려서 기본 제한 시간(10초)으로는 부족하다.
const CREATE_TIMEOUT_MS = 70000;

/** 구독 상품 목록(월간·연간). productId는 DB가 만드는 값이라 화면에 박아 두지 않고 여기서 받는다. */
export async function getSubscriptionProducts(signal) {
  const { data } = await apiClient.get("/subscription-products", { signal });
  return Array.isArray(data) ? data : [];
}

/** 내 구독 상태. 구독한 적 없거나 결제 전·실패면 status가 "FREE"로 온다. */
export async function getMySubscription(signal) {
  const { data } = await apiClient.get("/subscriptions/me", { signal });
  return data;
}

/** 결제 내역. 최근 순 전체 목록이다. */
export async function getPayments(signal) {
  const { data } = await apiClient.get("/payments", { signal });
  return Array.isArray(data) ? data : [];
}

/** 카드 등록 준비. 토스 카드 등록창에 넘길 customerKey를 받는다. 필드 이름이 결제 요청(productId)과 다르다. */
export async function prepareSubscription(productId) {
  const { data } = await apiClient.post("/subscriptions/prepare", { subscriptionProductId: productId });
  if (!data?.customerKey) throw new Error("Invalid subscription prepare response");
  return data;
}

/**
 * 카드 등록창에서 돌아온 값으로 실제 결제한다. 201이면 완료, 202면 결과를 확인하지 못한 것이다.
 * authKey는 한 번만 쓸 수 있으므로 이 요청은 다시 보내지 않는다.
 */
export async function createSubscription({ productId, authKey, customerKey }) {
  const response = await apiClient.post(
    "/subscriptions",
    { productId, authKey, customerKey },
    { timeout: CREATE_TIMEOUT_MS },
  );
  return response.status;
}

/** 구독 해지. 이용 기간이 끝날 때까지는 유료로 쓰고, 다음 결제부터 멈춘다. */
export async function cancelSubscription() {
  await apiClient.post("/subscriptions/me/cancel");
}

/** 결제 전액 환불. 승인 후 7일 안의 가장 최근 결제만 되고, 환불되면 바로 무료로 바뀐다. reason은 200자까지. */
export async function refundPayment(paymentId, reason) {
  await apiClient.post(`/payments/${paymentId}/refund`, { reason }, { timeout: CREATE_TIMEOUT_MS });
}

/** 서버 오류 본문의 code. 응답이 없으면(시간 초과·네트워크) null. */
export function subscriptionErrorCode(error) {
  return isAxiosError(error) ? (error.response?.data?.code ?? null) : null;
}

/** 응답을 아예 받지 못했는지. 결제 요청에서 이 경우는 다시 보내지 않고 구독 상태부터 확인한다. */
export function isNoResponse(error) {
  return isAxiosError(error) && !error.response;
}
