import { useState } from "react";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import SettingIcon from "../../components/common/SettingIcon.jsx";
import NotReadyDialog from "../../components/subscription/NotReadyDialog.jsx";
import ReceiptSheet from "../../components/subscription/ReceiptSheet.jsx";
import RefundSheet from "../../components/subscription/RefundSheet.jsx";
import usePayments from "../../hooks/subscription/usePayments.js";
import { PAYMENT_STATUS_LABELS, SUBSCRIPTION_PATH, formatPrice } from "../../utils/subscription/subscriptionPlans.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

const REFUND_PERIOD_MS = 7 * 24 * 60 * 60 * 1000; // 승인 시각부터 7일

/** 결제 한 건의 한국 날짜를 [연, 월, 일]로 준다. 취소는 취소한 날이고, 실패한 결제는 승인 시각이 없어 null이다. */
function paymentDay(payment) {
  const date = new Date((payment.status === "CANCELED" ? payment.canceledAt : payment.approvedAt) ?? NaN);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }).split("-");
}

/** 환불할 수 있는 결제. 서버와 같은 기준으로, 실패를 뺀 가장 최근 결제가 7일 안에 승인됐을 때만이다. */
function findRefundable(payments) {
  const latest = payments?.find((payment) => payment.status !== "FAILED");
  if (latest?.status !== "PAID") return null;
  const until = new Date(latest.approvedAt).getTime() + REFUND_PERIOD_MS;
  return Date.now() <= until ? { payment: latest, until: new Date(until).toISOString() } : null;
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

/** 결제 내역(M_History). GET /payments로 받은 결제 목록이고, 누르면 영수증이 열린다. 환불은 영수증에서 신청한다. */
export default function PaymentHistory() {
  const { payments, loadError, retry } = usePayments();
  const [receipt, setReceipt] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
  const [notice, setNotice] = useState(null);
  const refundable = findRefundable(payments);
  const isRefundable = (payment) => payment.paymentId === refundable?.payment.paymentId;

  // 환불 창을 닫고 결과를 알린 뒤 내역을 다시 받는다.
  const finishRefund = (title, message) => {
    setRefundTarget(null);
    setNotice({ title, message });
    retry();
  };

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
              <button type="button" className={styles.bill} onClick={() => setReceipt(payment)}>
                <span className={styles.day}>{payment.dayText}</span>
                <b>{payment.productName}</b>
                <span className={styles.amount}>
                  <b>{formatPrice(payment.amount)}</b>
                  {isRefundable(payment) ? (
                    <small className={styles.refundable}>환불 가능</small>
                  ) : (
                    <small className={payment.status === "FAILED" ? styles.failed : undefined}>
                      {PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}
                    </small>
                  )}
                </span>
                <SettingIcon name="next" size={18} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    ));
  }

  return (
    <SubscriptionLayout title="결제 내역" backTo={SUBSCRIPTION_PATH}>
      {content}
      {receipt && (
        <ReceiptSheet
          payment={receipt}
          refundUntil={isRefundable(receipt) ? refundable.until : ""}
          onClose={() => setReceipt(null)}
          onRefund={() => {
            setReceipt(null);
            setRefundTarget(receipt);
          }}
        />
      )}
      {refundTarget && (
        <RefundSheet
          payment={refundTarget}
          onClose={() => setRefundTarget(null)}
          onDone={() =>
            finishRefund("환불이 완료됐어요", "결제한 카드로 돌려드려요. 카드사에 따라 며칠 걸릴 수 있어요. 이제 무료로 함께해요.")
          }
          onStale={(message) => finishRefund("환불을 확인해 주세요", message)}
        />
      )}
      {notice && <NotReadyDialog title={notice.title} message={notice.message} onClose={() => setNotice(null)} />}
    </SubscriptionLayout>
  );
}
