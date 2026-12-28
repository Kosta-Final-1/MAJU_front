import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { prepareSubscription, subscriptionErrorCode } from "../../api/subscription/subscriptionApi.js";
import BillingTermsSheet from "../../components/subscription/BillingTermsSheet.jsx";
import CancelSheet from "../../components/subscription/CancelSheet.jsx";
import NotReadyDialog from "../../components/subscription/NotReadyDialog.jsx";
import PlanSheet from "../../components/subscription/PlanSheet.jsx";
import TicketFaces from "../../components/subscription/TicketFaces.jsx";
import ticketStyles from "../../components/subscription/Ticket.module.css";
import SettingIcon from "../../components/common/SettingIcon.jsx";
import useMySubscription from "../../hooks/subscription/useMySubscription.js";
import useSubscriptionProducts from "../../hooks/subscription/useSubscriptionProducts.js";
import {
  FREE_PERSONA_LIMIT,
  PAID_PERSONA_LIMIT,
  formatKoreanDate,
  formatPrice,
} from "../../utils/subscription/subscriptionPlans.js";
import { hasTossClientKey, requestCardRegistration } from "../../utils/subscription/tossPayments.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

// 티켓이 뜯어지는 움직임이 거의 끝난 뒤 상품 창을 연다(ms).
const TEAR_MS = 480;

/** 결제 준비가 실패했을 때 보여 줄 안내 */
function checkoutErrorMessage(error) {
  switch (subscriptionErrorCode(error)) {
    case "SUBSCRIPTION_ALREADY_EXISTS":
      return "이미 이용 중인 구독이 있거나 결제를 처리하고 있어요. 구독 상태를 다시 확인해 주세요.";
    case "SUBSCRIPTION_NOT_FOUND":
      return "고른 상품을 찾을 수 없어요. 상품을 다시 골라 주세요.";
    default:
      return "결제 화면을 열지 못했어요. 잠시 후 다시 시도해 주세요. 결제는 이루어지지 않았어요.";
  }
}

/** 이용 중인 구독의 다음 결제 줄. 해지를 신청했으면 더 결제하지 않는다. */
function nextPaymentText({ status, nextBillingAt, price }) {
  if (status === "CANCEL_SCHEDULED") return "없음";
  if (status === "PAST_DUE") return "결제를 다시 시도하고 있어요";
  return `${formatKoreanDate(nextBillingAt)} · ${formatPrice(price)}`;
}

/**
 * 구독 관리(M_Sub). 내 구독 상태(/subscriptions/me)에 맞춰 유료·무료 티켓을 보여준다.
 * 유료 티켓 → 상품 시트(Pop13) → 약관 시트(T06) → 카드 등록 준비 → 토스 카드 등록창.
 * 이용 중이면 다음 결제를 보여주고 해지할 수 있다. 환불은 결제 내역의 영수증에서 신청한다.
 * 카드 등록창에서는 돈이 빠지지 않고, 돌아온 성공 화면(BillingSuccess)에서 결제한다.
 */
export default function MySubscription() {
  const { subscription, isPaid, personaLimit, loadError, retry } = useMySubscription();
  const { products: priceList } = useSubscriptionProducts();
  // 열린 창: plan(상품) · terms(약관) · error(결제 준비 실패) · cancel(해지 확인) · canceled(해지 완료) · stale(해지할 수 없음)
  const [sheet, setSheet] = useState("");
  const [isTorn, setIsTorn] = useState(false);
  const [plan, setPlan] = useState(null);
  const [products, setProducts] = useState([]);
  const [isPaying, setIsPaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // 해지 완료 창에 보여 줄 글. 상태를 다시 받기 전에 정해 둔다.
  const [canceledMessage, setCanceledMessage] = useState("");
  // 아주 빠르게 두 번 눌러도 카드 등록 준비를 한 번만 보낸다.
  const payingRef = useRef(false);
  const tearTimer = useRef(null);
  useEffect(() => () => clearTimeout(tearTimer.current), []);

  // 창을 닫으면 뜯어진 티켓도 원래대로 붙는다.
  const closeSheet = () => {
    setSheet("");
    setIsTorn(false);
  };
  const tearTicket = () => {
    if (isTorn) return;
    setIsTorn(true);
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    tearTimer.current = setTimeout(() => setSheet("plan"), isStill ? 0 : TEAR_MS);
  };

  const isLoading = !subscription && !loadError;
  const isCancelScheduled = subscription?.status === "CANCEL_SCHEDULED";

  const handleCanceled = () => {
    setCanceledMessage(
      subscription.status === "PAST_DUE"
        ? "이제 무료로 함께해요. 언제든 다시 구독할 수 있어요."
        : `${formatKoreanDate(subscription.currentPeriodEnd)}까지 지금처럼 쓸 수 있어요. 다음 결제는 없어요.`,
    );
    setSheet("canceled");
    retry();
  };

  const showError = (message) => {
    setErrorMessage(message);
    setSheet("error");
  };

  // 약관 동의 후: 서버에서 customerKey를 받아 토스 카드 등록창을 띄운다. 성공하면 토스가 페이지를 옮긴다.
  const handlePay = async () => {
    if (payingRef.current || !plan) return;
    if (!hasTossClientKey) {
      showError("결제 설정이 아직 준비되지 않았어요. 결제는 이루어지지 않았어요.");
      return;
    }
    payingRef.current = true;
    setIsPaying(true);
    try {
      const { customerKey } = await prepareSubscription(plan.productId);
      // 약관 창은 showModal()로 브라우저 최상위 층에 떠서 z-index로도 토스 결제창이 그 위로 올라가지 못한다.
      // 토스 창을 띄우기 전에 약관 창을 확실히 닫는다(flushSync: 닫힌 화면을 먼저 그린 뒤 다음 줄로 간다).
      flushSync(closeSheet);
      await requestCardRegistration({ customerKey, productId: plan.productId });
    } catch (error) {
      // 사용자가 카드 등록창을 닫으면 토스가 오류를 던질 수 있다. 결제는 되지 않았으니 다시 누를 수 있게 둔다.
      payingRef.current = false;
      setIsPaying(false);
      if (subscriptionErrorCode(error) === "SUBSCRIPTION_ALREADY_EXISTS") retry();
      if (error?.code === "USER_CANCEL" || error?.code === "PAY_PROCESS_CANCELED") return;
      showError(checkoutErrorMessage(error));
    }
  };

  const monthly = priceList?.find((product) => product.periodMonths === 1);

  return (
    <SubscriptionLayout title="구독 관리" backTo="/my/settings">
      <h2 className={`${styles.lead} ${styles.ticketLead}`}>함께할 티켓을 골라요</h2>
      {loadError && (
        <p role="alert" className={styles.notice}>
          {loadError}{" "}
          <button type="button" onClick={retry}>
            다시 불러오기
          </button>
        </p>
      )}
      {isPaid ? (
        <div className={ticketStyles.paid}>
          <TicketFaces
            title={subscription.productName ?? "유료"}
            text={`페르소나 ${personaLimit}명까지 함께해요`}
            note={`${formatKoreanDate(subscription.currentPeriodEnd)}까지`}
            side={<span className={ticketStyles.using}>{isCancelScheduled ? "해지 예정" : "이용 중"}</span>}
          />
        </div>
      ) : (
        <button
          type="button"
          className={`${ticketStyles.paid} ${ticketStyles.press} ${isTorn ? ticketStyles.torn : ""}`}
          disabled={isLoading}
          onClick={tearTicket}
        >
          <TicketFaces
            title="유료"
            text={`페르소나 ${PAID_PERSONA_LIMIT}명까지 함께해요`}
            note={monthly ? `월 ${formatPrice(monthly.price)}` : ""}
            side={
              <>
                <span className={ticketStyles.go}><SettingIcon name="next" size={20} /></span>
                구독하기
              </>
            }
          />
        </button>
      )}
      <div className={ticketStyles.free}>
        <TicketFaces
          title="무료"
          text={`페르소나 ${FREE_PERSONA_LIMIT}명까지 함께해요`}
          note="0원"
          side={
            subscription && !isPaid ? (
              <span className={ticketStyles.using}>이용 중</span>
            ) : (
              <span className={ticketStyles.basic}>기본</span>
            )
          }
        />
      </div>

      {isPaid && (
        <div className={styles.manage}>
          <p>
            <span>다음 결제</span>
            {nextPaymentText(subscription)}
          </p>
          {!isCancelScheduled && (
            <button type="button" onClick={() => setSheet("cancel")}>
              구독 해지
              <SettingIcon name="next" size={18} />
            </button>
          )}
        </div>
      )}

      {sheet === "cancel" && isPaid && (
        <CancelSheet
          subscription={subscription}
          onClose={closeSheet}
          onDone={handleCanceled}
          onStale={() => {
            setSheet("stale");
            retry();
          }}
        />
      )}
      {sheet === "canceled" && <NotReadyDialog title="구독을 해지했어요" message={canceledMessage} onClose={closeSheet} />}
      {sheet === "stale" && (
        <NotReadyDialog
          title="해지할 수 있는 구독이 없어요"
          message="이미 해지했거나 이용 기간이 끝났어요. 지금 구독 상태를 다시 불러왔어요."
          onClose={closeSheet}
        />
      )}
      {sheet === "plan" && (
        <PlanSheet
          initialProductId={plan?.productId}
          onClose={closeSheet}
          onNext={(picked, list) => {
            setPlan(picked);
            setProducts(list);
            setSheet("terms");
          }}
        />
      )}
      {sheet === "terms" && plan && (
        <BillingTermsSheet
          plan={plan}
          products={products}
          isPaying={isPaying}
          onClose={isPaying ? () => {} : closeSheet}
          onPay={handlePay}
        />
      )}
      {sheet === "error" && <NotReadyDialog title="결제를 시작하지 못했어요" message={errorMessage} onClose={closeSheet} />}
    </SubscriptionLayout>
  );
}
