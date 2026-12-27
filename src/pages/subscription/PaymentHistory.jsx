import StatusMessage from "../../components/persona/StatusMessage.jsx";
import usePayments from "../../hooks/subscription/usePayments.js";
import { SUBSCRIPTION_PATH, formatPrice } from "../../utils/subscription/subscriptionPlans.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

// 결제 상태 글자
const PAYMENT_STATUS_LABELS = { PAID: "결제 완료", FAILED: "결제 실패", CANCELED: "결제 취소" };

/** 결제 한 건의 한국 날짜를 [연, 월, 일]로 준다. 취소는 취소한 날이고, 실패한 결제는 승인 시각이 없어 null이다. */
function paymentDay(payment) {
  const date = new Date((payment.status === "CANCELED" ? payment.canceledAt : payment.approvedAt) ?? NaN);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }).split("-");
}

/** 서버가 준 순서(최근 순)를 지키며 연도별로 묶는다. 날짜가 없는 결제는 바로 앞 결제와 같은 묶음에 둔다. */
function groupByYear(payments) {
  const groups = [];
  for (const payment of payments) {
    const day = paymentDay(payment);
    const last = groups.at(-1);
    if (!last || (day && last.year !== day[0])) groups.push({ year: day?.[0] ?? "", items: [] });
    groups.at(-1).items.push({ ...payment, dayText: day ? `${day[1]}.${day[2]}` : "—" });
  }
  return groups;
}

/** 결제 내역(M_History). GET /payments로 받은 결제 목록만 보여준다. */
export default function PaymentHistory() {
  const { payments, loadError, retry } = usePayments();

  let content;
  if (loadError) content = <StatusMessage message={loadError} isError actionLabel="다시 불러오기" onAction={retry} />;
  else if (!payments) content = <StatusMessage message="불러오는 중이에요." />;
  else if (payments.length === 0) content = <p className={styles.empty}>아직 결제한 내역이 없어요</p>;
  else {
    content = groupByYear(payments).map(({ year, items }) => (
      <section key={items[0].paymentId}>
        {year && <h2 className={styles.year}>{year}년</h2>}
        <ul className={styles.bills}>
          {items.map((payment) => (
            <li key={payment.paymentId}>
              <span className={styles.day}>{payment.dayText}</span>
              <b>{payment.productName}</b>
              <span className={styles.amount}>
                <b>{formatPrice(payment.amount)}</b>
                <small className={payment.status === "FAILED" ? styles.failed : undefined}>
                  {PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}
                </small>
              </span>
            </li>
          ))}
        </ul>
      </section>
    ));
  }

  return (
    <SubscriptionLayout title="결제 내역" backTo={SUBSCRIPTION_PATH}>
      {content}
    </SubscriptionLayout>
  );
}
