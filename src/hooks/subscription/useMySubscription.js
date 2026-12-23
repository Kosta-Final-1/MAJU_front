import { getMySubscription } from "../../api/subscription/subscriptionApi.js";
import { FREE_PERSONA_LIMIT, isPaidStatus } from "../../utils/subscription/subscriptionPlans.js";
import useSubscriptionLoad from "./useSubscriptionLoad.js";

/**
 * 내 구독 상태(GET /subscriptions/me). 구독 화면과 홈의 페르소나 칸 수에 쓴다.
 * - personaLimit: 만들 수 있는 페르소나 수. 받기 전이나 실패하면 무료 기준(3)으로 둔다.
 * - isPaid: 유료인지
 */
export default function useMySubscription(enabled = true) {
  const { data, loadError, retry } = useSubscriptionLoad(getMySubscription, "구독 상태를 불러오지 못했어요.", enabled);
  return {
    subscription: data,
    isPaid: isPaidStatus(data?.status),
    personaLimit: Number.isInteger(data?.personaLimit) ? data.personaLimit : FREE_PERSONA_LIMIT,
    loadError,
    retry,
  };
}
