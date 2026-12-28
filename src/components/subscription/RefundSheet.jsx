import { useRef, useState } from "react";
import { isNoResponse, refundPayment, subscriptionErrorCode } from "../../api/subscription/subscriptionApi.js";
import PopupDialog from "../common/PopupDialog.jsx";
import { formatKoreanDate, formatPrice } from "../../utils/subscription/subscriptionPlans.js";
import styles from "./SubscriptionSheet.module.css";

const REFUND_REASONS = ["단순 변심", "서비스가 기대와 달라요", "중복 결제", "기타"];
const REASON_MAX = 200;

/**
 * 환불 신청 창. 전액 환불이고, 되면 바로 무료로 바뀐다. 사유는 서버가 꼭 받아야 해서 하나를 고르게 한다.
 * 환불되면 onDone(), 결과를 모르거나 환불할 수 없는 결제이면 onStale(안내 글)로 부모가 내역을 다시 받는다.
 */
export default function RefundSheet({ payment, onDone, onStale, onClose }) {
  const [picked, setPicked] = useState("");
  const [detail, setDetail] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const busyRef = useRef(false);
  const reason = picked === "기타" ? detail.trim() : picked;

  const handleRefund = async () => {
    if (busyRef.current || !reason) return;
    busyRef.current = true;
    setIsBusy(true);
    setError("");
    try {
      await refundPayment(payment.paymentId, reason);
      onDone();
    } catch (cause) {
      const code = subscriptionErrorCode(cause);
      if (isNoResponse(cause)) {
        onStale("환불 결과를 아직 확인하지 못했어요. 결제 내역에 환불 완료로 바뀌었는지 확인해 주세요.");
        return;
      }
      if (code === "REFUND_NOT_ALLOWED" || code === "PAYMENT_NOT_FOUND") {
        onStale("환불할 수 없는 결제예요. 결제한 지 7일이 지났거나 이미 환불했을 수 있어요.");
        return;
      }
      busyRef.current = false;
      setIsBusy(false);
      setError("환불하지 못했어요. 잠시 후 다시 눌러 주세요.");
    }
  };

  return (
    <PopupDialog
      variant="sheet"
      title="환불을 신청할까요?"
      description="환불되면 구독이 끝나고 바로 무료로 바뀌어요."
      dismissOnBackdrop
      isBusy={isBusy}
      onClose={onClose}
      footer={
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} disabled={isBusy} onClick={onClose}>
            취소
          </button>
          <button type="button" className={styles.primary} disabled={!reason || isBusy} onClick={handleRefund}>
            {isBusy ? "환불하는 중…" : "환불 신청"}
          </button>
        </div>
      }
    >
      <div className={styles.summary}>
        <div className={styles.row}>
          <span>상품</span>
          <b>{payment.productName}</b>
        </div>
        <div className={styles.row}>
          <span>결제한 날</span>
          <b>{formatKoreanDate(payment.approvedAt)}</b>
        </div>
        <div className={styles.row}>
          <span>돌려받는 금액</span>
          <b>{formatPrice(payment.amount)}</b>
        </div>
      </div>
      <fieldset className={styles.reasons} disabled={isBusy}>
        <legend>이유를 골라 주세요</legend>
        {REFUND_REASONS.map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="refundReason"
              value={name}
              checked={picked === name}
              onChange={() => setPicked(name)}
            />
            <span>{name}</span>
          </label>
        ))}
        {picked === "기타" && (
          <input
            type="text"
            className={styles.reasonInput}
            value={detail}
            maxLength={REASON_MAX}
            placeholder="짧게 적어 주세요"
            aria-label="기타 환불 이유"
            onChange={(event) => setDetail(event.target.value)}
          />
        )}
      </fieldset>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </PopupDialog>
  );
}
