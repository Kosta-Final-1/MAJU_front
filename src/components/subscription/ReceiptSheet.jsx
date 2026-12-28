import PopupDialog from "../common/PopupDialog.jsx";
import { PAYMENT_STATUS_LABELS, formatKoreanDate, formatPrice } from "../../utils/subscription/subscriptionPlans.js";
import styles from "./SubscriptionSheet.module.css";

/** 결제 한 건의 영수증. refundUntil(환불할 수 있는 마지막 시각)이 있을 때만 아래에 환불 신청이 보인다. */
export default function ReceiptSheet({ payment, refundUntil, onRefund, onClose }) {
  const rows = [
    ["상태", PAYMENT_STATUS_LABELS[payment.status] ?? payment.status],
    ["결제한 날", payment.approvedAt && formatKoreanDate(payment.approvedAt)],
    ["환불한 날", payment.canceledAt && formatKoreanDate(payment.canceledAt)],
  ].filter(([, value]) => value);

  return (
    <PopupDialog
      variant="sheet"
      title={payment.productName}
      dismissOnBackdrop
      onClose={onClose}
      footer={
        <div className={styles.receiptFooter}>
          <button type="button" className={styles.primary} onClick={onClose}>
            확인
          </button>
          {refundUntil && (
            <p>
              {formatKoreanDate(refundUntil)}까지 환불할 수 있어요
              <button type="button" onClick={onRefund}>
                환불 신청
              </button>
            </p>
          )}
        </div>
      }
    >
      <div className={styles.receipt}>
        <strong>{formatPrice(payment.amount)}</strong>
        {rows.map(([label, value]) => (
          <div key={label} className={styles.row}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
    </PopupDialog>
  );
}
