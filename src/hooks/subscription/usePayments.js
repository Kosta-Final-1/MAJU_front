import { getPayments } from "../../api/subscription/subscriptionApi.js";
import useSubscriptionLoad from "./useSubscriptionLoad.js";

/** 결제 내역(GET /payments). 최근 순이다. */
export default function usePayments() {
  const { data, loadError, retry } = useSubscriptionLoad(getPayments, "결제 내역을 불러오지 못했어요.");
  return { payments: data, loadError, retry };
}
