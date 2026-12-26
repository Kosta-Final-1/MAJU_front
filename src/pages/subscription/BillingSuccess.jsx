import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SlideLink from "../../components/common/SlideLink.jsx";
import { createSubscription, isNoResponse, subscriptionErrorCode } from "../../api/subscription/subscriptionApi.js";
import useMySubscription from "../../hooks/subscription/useMySubscription.js";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";
import PaymentDone from "./PaymentDone.jsx";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

// 한 번 쓴 authKey를 기억해 두는 곳. 새로고침해도 같은 결제 요청을 다시 보내지 않게 한다.
const USED_AUTH_KEY = "maju.billing.usedAuthKey";

// 화면 상태별 제목과 안내. 결제 완료(done)는 PaymentDone이 따로 보여준다.
const RESULTS = {
  paying: { title: "결제하고 있어요", message: "잠시만 기다려 주세요. 이 화면을 닫거나 새로고침하지 마세요." },
  unknown: {
    title: "결제 결과를 확인하지 못했어요",
    message: "결제가 되었을 수 있어요. 다시 결제하지 말고 구독 관리에서 상태를 확인해 주세요. 결제되지 않았는데 금액이 빠졌다면 문의해 주세요.",
  },
  used: {
    title: "이미 처리한 결제예요",
    message: "같은 결제를 다시 보내지 않았어요. 구독 관리에서 상태를 확인해 주세요.",
  },
  invalid: { title: "결제 정보가 없어요", message: "결제는 이루어지지 않았어요. 구독 관리에서 처음부터 다시 시도해 주세요." },
  cardFailed: { title: "카드를 등록하지 못했어요", message: "결제는 이루어지지 않았어요. 구독 관리에서 처음부터 다시 시도해 주세요." },
  declined: { title: "결제가 거절되었어요", message: "카드사에서 결제를 거절했어요. 다른 카드로 처음부터 다시 시도해 주세요." },
  notFound: {
    title: "결제 정보를 찾을 수 없어요",
    message: "이미 처리한 요청이거나 값이 맞지 않아요. 구독 관리에서 상태를 먼저 확인해 주세요.",
  },
  providerError: {
    title: "결제 서버와 연결하지 못했어요",
    message: "결제는 이루어지지 않았어요. 잠시 후 구독 관리에서 처음부터 다시 시도해 주세요.",
  },
};

/** 결제 요청 실패를 화면 상태로 바꾼다. 응답이 없으면 결과를 모르는 것이라 다시 보내지 않는다. */
function failureResult(error) {
  if (isNoResponse(error)) return "unknown";
  switch (subscriptionErrorCode(error)) {
    case "INVALID_REQUEST":
      return "cardFailed";
    case "PAYMENT_DECLINED":
      return "declined";
    case "SUBSCRIPTION_NOT_FOUND":
      return "notFound";
    case "PAYMENT_PROVIDER_ERROR":
      return "providerError";
    default:
      return "unknown";
  }
}

/**
 * 토스 카드 등록창의 성공 주소. 돌아온 authKey·customerKey로 POST /subscriptions를 보내 실제로 결제한다.
 * authKey는 한 번만 쓸 수 있어서, 요청은 한 번만 보내고 실패해도 자동으로 다시 보내지 않는다.
 */
/** 돌아온 주소의 값을 읽는다. 값이 없거나 이미 쓴 authKey면 결제 요청을 보내지 않을 상태로 시작한다. */
function readReturnParams(params) {
  const productId = Number(params.get("productId"));
  const authKey = params.get("authKey");
  const customerKey = params.get("customerKey");
  if (!Number.isSafeInteger(productId) || productId <= 0 || !authKey || !customerKey) {
    return { initial: "invalid" };
  }
  if (sessionStorage.getItem(USED_AUTH_KEY) === authKey) return { initial: "used" };
  return { initial: "paying", request: { productId, authKey, customerKey } };
}

export default function BillingSuccess() {
  const [params] = useSearchParams();
  // 첫 화면에서 한 번만 읽는다. 결제 요청 뒤 주소가 바뀌어도 다시 계산하지 않는다.
  const [returned] = useState(() => readReturnParams(params));
  const [result, setResult] = useState(returned.initial);
  const requested = useRef(false);
  // 결제가 끝나면 티켓에 적을 상품 이름과 이용 기한을 받는다. 못 받아도 완료 화면은 보여준다.
  const { subscription, isPaid, loadError } = useMySubscription(result === "done");

  useEffect(() => {
    if (!returned.request || requested.current) return;
    requested.current = true;
    // 요청을 보내기 전에 기록한다. 응답 전에 새로고침해도 두 번 결제하지 않게 하려는 것이다.
    sessionStorage.setItem(USED_AUTH_KEY, returned.request.authKey);

    createSubscription(returned.request)
      .then((status) => setResult(status === 201 ? "done" : "unknown"))
      .catch((error) => setResult(failureResult(error)));
  }, [returned]);

  const isLoadingTicket = result === "done" && !subscription && !loadError;
  if (result === "done" && !isLoadingTicket) return <PaymentDone subscription={isPaid ? subscription : null} />;

  const isPaying = result === "paying" || isLoadingTicket;
  const { title, message } = RESULTS[isPaying ? "paying" : result];

  return (
    <SubscriptionLayout
      title="결제"
      backTo={SUBSCRIPTION_PATH}
      footer={
        !isPaying && (
          <SlideLink to={SUBSCRIPTION_PATH} replace isBack className={styles.primaryButton}>
            구독 관리로
          </SlideLink>
        )
      }
    >
      <div className={styles.result}>
        <p role="status" className={styles.resultTitle}>
          {title}
        </p>
        <p>{message}</p>
      </div>
    </SubscriptionLayout>
  );
}
