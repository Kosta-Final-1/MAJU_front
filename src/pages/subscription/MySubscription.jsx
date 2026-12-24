import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import { prepareSubscription, subscriptionErrorCode } from "../../api/subscription/subscriptionApi.js";
import BillingTermsSheet from "../../components/subscription/BillingTermsSheet.jsx";
import NotReadyDialog from "../../components/subscription/NotReadyDialog.jsx";
import PlanSheet from "../../components/subscription/PlanSheet.jsx";
import useActivePersonas from "../../hooks/subscription/useActivePersonas.js";
import useMySubscription from "../../hooks/subscription/useMySubscription.js";
import {
  FREE_PERSONA_LIMIT,
  PAID_PERSONA_LIMIT,
  PAYMENT_HISTORY_PATH,
  formatKoreanDate,
  formatPrice,
} from "../../utils/subscription/subscriptionPlans.js";
import { hasTossClientKey, requestCardRegistration } from "../../utils/subscription/tossPayments.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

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

/**
 * 구독 관리(M_Sub). 내 구독 상태(/subscriptions/me)로 무료·유료를 나눠 보여준다.
 * 유료로 바꾸기 → 상품 시트(Pop13) → 약관 시트(T06) → 카드 등록 준비 → 토스 카드 등록창.
 * 카드 등록창에서는 돈이 빠지지 않고, 돌아온 성공 화면(BillingSuccess)에서 결제한다.
 */
export default function MySubscription() {
  const { personas } = useActivePersonas();
  const { subscription, isPaid, personaLimit, loadError, retry } = useMySubscription();
  // 열린 창: plan(상품) · terms(약관) · error(결제 준비 실패)
  const [sheet, setSheet] = useState("");
  const [plan, setPlan] = useState(null);
  const [products, setProducts] = useState([]);
  const [isPaying, setIsPaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // 아주 빠르게 두 번 눌러도 카드 등록 준비를 한 번만 보낸다.
  const payingRef = useRef(false);
  const closeSheet = () => setSheet("");

  const personaCount = personas ? personas.length : "—";
  const isLoading = !subscription && !loadError;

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

  const statusText = isLoading
    ? "구독 상태를 불러오는 중…"
    : `${isPaid ? `유료 · ${subscription.productName}` : "현재 무료"} · 페르소나 ${personaCount} / ${personaLimit}`;

  return (
    <SubscriptionLayout
      title="구독 관리"
      backTo="/my/settings"
      breadcrumb="마이 › 구독·결제 관리"
      footer={
        !isPaid && (
          <button type="button" className={styles.primaryButton} disabled={isLoading} onClick={() => setSheet("plan")}>
            유료로 바꾸기
          </button>
        )
      }
    >
      <p className={styles.status}>{statusText}</p>
      {loadError && (
        <p role="alert" className={styles.noticeBox}>
          {loadError}{" "}
          <button type="button" className={styles.openLabel} onClick={retry}>
            다시 불러오기
          </button>
        </p>
      )}
      <div className={`${styles.card} ${isPaid ? "" : styles.currentCard}`}>
        <span className={styles.cardText}>
          <strong>무료</strong>
          <small>페르소나 최대 {FREE_PERSONA_LIMIT}개</small>
        </span>
        {!isPaid && !isLoading && <span className={styles.currentTag}>이용 중</span>}
      </div>
      {isPaid ? (
        <div className={`${styles.card} ${styles.currentCard}`}>
          <span className={styles.cardText}>
            <strong>
              {subscription.productName} · {formatPrice(subscription.price)}
            </strong>
            <small>
              페르소나 최대 {personaLimit}개 · {formatKoreanDate(subscription.startedAt)}부터{" "}
              {formatKoreanDate(subscription.currentPeriodEnd)}까지
            </small>
          </span>
          <span className={styles.currentTag}>이용 중</span>
        </div>
      ) : (
        <button type="button" className={styles.card} disabled={isLoading} onClick={() => setSheet("plan")}>
          <span className={styles.cardText}>
            <strong>유료</strong>
            <small>페르소나 최대 {PAID_PERSONA_LIMIT}개</small>
          </span>
          <span className={styles.arrow} aria-hidden="true">›</span>
        </button>
      )}
      <p className={styles.noticeBox}>
        결제는 토스페이먼츠로 진행돼요. 구독 해지·환불은 아직 준비 중이에요.
      </p>
      <Link to={PAYMENT_HISTORY_PATH} className={styles.card}>
        <span className={styles.cardText}>
          <strong>결제·구독 내역</strong>
          <small>상품명 · 결제일 · 금액 · 상태</small>
        </span>
        <span className={styles.arrow} aria-hidden="true">›</span>
      </Link>
      <Link to={PAYMENT_HISTORY_PATH} className={styles.card}>
        <span className={styles.cardText}>
          <strong>구독 해지·환불</strong>
          <small>해지 신청 · 환불 신청</small>
        </span>
        <span className={styles.arrow} aria-hidden="true">›</span>
      </Link>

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
