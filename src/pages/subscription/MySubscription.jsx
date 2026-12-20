import { useState } from "react";
import { Link } from "react-router-dom";
import BillingTermsSheet from "../../components/subscription/BillingTermsSheet.jsx";
import NotReadyDialog from "../../components/subscription/NotReadyDialog.jsx";
import PlanSheet from "../../components/subscription/PlanSheet.jsx";
import useActivePersonas from "../../hooks/subscription/useActivePersonas.js";
import {
  FREE_PERSONA_LIMIT,
  PAID_PERSONA_LIMIT,
  PAYMENT_HISTORY_PATH,
} from "../../utils/subscription/subscriptionPlans.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

/**
 * 구독 관리(M_Sub). 구독 API가 없어서 모든 회원을 무료로 보여준다.
 * 유료로 바꾸기 → 상품 시트(Pop13) → 약관 시트(T06) → "결제는 준비 중" 안내. 결제가 된 것처럼 보이지 않는다.
 */
export default function MySubscription() {
  const { personas } = useActivePersonas();
  // 열린 창: plan(상품) · terms(약관) · notReady(준비 중)
  const [sheet, setSheet] = useState("");
  const [plan, setPlan] = useState(null);
  const closeSheet = () => setSheet("");

  const personaCount = personas ? personas.length : "—";

  return (
    <SubscriptionLayout
      title="구독 관리"
      backTo="/my/settings"
      breadcrumb="마이 › 구독·결제 관리"
      footer={
        <button type="button" className={styles.primaryButton} onClick={() => setSheet("plan")}>
          유료로 바꾸기
        </button>
      }
    >
      <p className={styles.status}>
        현재 무료 · 페르소나 {personaCount} / {FREE_PERSONA_LIMIT}
      </p>
      <div className={`${styles.card} ${styles.currentCard}`}>
        <span className={styles.cardText}>
          <strong>무료</strong>
          <small>페르소나 최대 {FREE_PERSONA_LIMIT}개</small>
        </span>
        <span className={styles.currentTag}>이용 중</span>
      </div>
      <button type="button" className={styles.card} onClick={() => setSheet("plan")}>
        <span className={styles.cardText}>
          <strong>유료</strong>
          <small>페르소나 최대 {PAID_PERSONA_LIMIT}개</small>
        </span>
        <span className={styles.arrow} aria-hidden="true">›</span>
      </button>
      <p className={styles.noticeBox}>
        결제 기능은 아직 준비 중이에요. 가격·기간·환불·무료 전환 시점이 정해지면 이곳에서 바로 바꿀 수 있어요.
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
          initialPlanId={plan?.id}
          onClose={closeSheet}
          onNext={(picked) => {
            setPlan(picked);
            setSheet("terms");
          }}
        />
      )}
      {sheet === "terms" && plan && (
        <BillingTermsSheet plan={plan} onClose={closeSheet} onPay={() => setSheet("notReady")} />
      )}
      {sheet === "notReady" && (
        <NotReadyDialog
          title="결제는 준비 중이에요"
          message="아직 결제 기능이 연결되지 않아 유료로 바꿀 수 없어요. 결제가 이루어지지 않았어요."
          onClose={closeSheet}
        />
      )}
    </SubscriptionLayout>
  );
}
