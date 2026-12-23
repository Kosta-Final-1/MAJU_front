import { getSubscriptionProducts } from "../../api/subscription/subscriptionApi.js";
import useSubscriptionLoad from "./useSubscriptionLoad.js";

/** 구독 상품 목록(GET /subscription-products). 상품 시트를 열 때 부른다. */
export default function useSubscriptionProducts() {
  const { data, loadError, retry } = useSubscriptionLoad(getSubscriptionProducts, "상품을 불러오지 못했어요.");
  return { products: data, loadError, retry };
}
