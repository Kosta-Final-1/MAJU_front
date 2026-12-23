import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useMySubscription from "../../hooks/subscription/useMySubscription.js";
import usePayments from "../../hooks/subscription/usePayments.js";
import {
  SUBSCRIPTION_PATH,
  formatKoreanDate,
  formatPrice,
} from "../../utils/subscription/subscriptionPlans.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

const NOTICE_MS = 2000;

// 결제 상태 글자
const PAYMENT_STATUS_LABELS = { PAID: "결제 완료", FAILED: "결제 실패", CANCELED: "결제 취소" };

/** 결제 한 건의 날짜. 실패한 결제는 승인 시각이 없어서 "—"로 보인다. */
function paymentDate(payment) {
  if (payment.status === "CANCELED") return `${formatKoreanDate(payment.canceledAt)} 취소`;
  return formatKoreanDate(payment.approvedAt);
}

/**
 * 결제 내역(M_History). GET /payments로 결제 목록을, /subscriptions/me로 지금 구독 상태를 보여준다.
 * 해지(Pop16)·환불(Pop17) API가 아직 없어서 두 버튼은 "준비 중" 안내만 띄운다.
 */
export default function PaymentHistory() {
  const { payments, loadError, retry } = usePayments();
  const { subscription, isPaid } = useMySubscription();
  const [notice, setNotice] = useState("");
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const showNotice = (message) => {
    setNotice(message);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(""), NOTICE_MS);
  };

  const planText = subscription ? (isPaid ? subscription.productName : "무료") : "—";
  const countText = payments ? (payments.length > 0 ? `결제 ${payments.length}건` : "결제 내역 없음") : "불러오는 중…";

  return (
    <SubscriptionLayout
      title="결제 내역"
      backTo={SUBSCRIPTION_PATH}
      breadcrumb="마이 › 구독·결제 관리 › 이용 내역"
      footer={
        <Link to={SUBSCRIPTION_PATH} replace className={styles.primaryButton}>
          이용 관리로
        </Link>
      }
    >
      <p className={styles.status}>
        {planText} · {countText}
      </p>
      {loadError && (
        <p role="alert" className={styles.noticeBox}>
          {loadError}{" "}
          <button type="button" className={styles.openLabel} onClick={retry}>
            다시 불러오기
          </button>
        </p>
      )}
      {payments && payments.length === 0 && (
        <p className={styles.noticeBox}>유료 이용 시 상품명·결제일·금액·결과를 표시해요.</p>
      )}
      {payments && payments.length > 0 && (
        <ul className={styles.pickList} aria-label="결제 목록">
          {payments.map((payment) => (
            <li key={payment.paymentId} className={styles.card}>
              <span className={styles.cardText}>
                <strong>
                  {payment.productName} · {formatPrice(payment.amount)}
                </strong>
                <small>{paymentDate(payment)}</small>
              </span>
              <span className={styles.openLabel}>{PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}</span>
            </li>
          ))}
        </ul>
      )}
      <Link to={SUBSCRIPTION_PATH} replace className={styles.card}>
        <span className={styles.cardText}>
          <strong>구독 상태</strong>
          <small>
            {isPaid ? `${planText} · ${formatKoreanDate(subscription.currentPeriodEnd)}까지` : planText}
          </small>
        </span>
        <span className={styles.openLabel}>열기</span>
      </Link>
      <button type="button" className={styles.card} onClick={() => showNotice("취소·환불은 아직 준비 중이에요")}>
        <span className={styles.cardText}>
          <strong>취소·환불 신청</strong>
          <small>가능 여부 확인 후 처리</small>
        </span>
        <span className={styles.openLabel}>열기</span>
      </button>
      <button type="button" className={styles.card} onClick={() => showNotice("구독 해지는 아직 준비 중이에요")}>
        <span className={styles.cardText}>
          <strong>구독 해지</strong>
          <small>종료일 · 무료 전환일 확인 → 이용할 페르소나 선택</small>
        </span>
        <span className={styles.openLabel}>열기</span>
      </button>
      {notice && (
        <p role="status" className={styles.toast}>
          {notice}
        </p>
      )}
    </SubscriptionLayout>
  );
}
