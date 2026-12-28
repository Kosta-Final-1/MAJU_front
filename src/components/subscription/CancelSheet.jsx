import { useRef, useState } from "react";
import { cancelSubscription, subscriptionErrorCode } from "../../api/subscription/subscriptionApi.js";
import PopupDialog from "../common/PopupDialog.jsx";
import { FREE_PERSONA_LIMIT, formatKoreanDate } from "../../utils/subscription/subscriptionPlans.js";
import styles from "./SubscriptionSheet.module.css";

/**
 * 구독 해지 확인 창. 약관대로 사유를 묻지 않는다.
 * 갱신 결제가 밀린 구독(PAST_DUE)은 이용 기간이 이미 끝나서 해지하면 바로 무료로 바뀐다.
 * 해지되면 onDone(), 이미 해지됐거나 해지할 수 없는 상태이면 onStale()로 부모가 상태를 다시 받는다.
 */
export default function CancelSheet({ subscription, onDone, onStale, onClose }) {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const busyRef = useRef(false);
  const endsNow = subscription.status === "PAST_DUE";

  const handleCancel = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsBusy(true);
    setError("");
    try {
      await cancelSubscription();
      onDone();
    } catch (cause) {
      const code = subscriptionErrorCode(cause);
      if (code === "SUBSCRIPTION_NOT_CANCELABLE" || code === "SUBSCRIPTION_NOT_FOUND") {
        onStale();
        return;
      }
      busyRef.current = false;
      setIsBusy(false);
      setError("해지 결과를 확인하지 못했어요. 잠시 후 다시 눌러 주세요.");
    }
  };

  return (
    <PopupDialog
      variant="sheet"
      title="구독을 해지할까요?"
      description={
        endsNow
          ? "밀린 결제는 더 시도하지 않고, 바로 무료로 바뀌어요."
          : "이용 기간이 끝날 때까지는 지금처럼 쓸 수 있어요."
      }
      dismissOnBackdrop
      isBusy={isBusy}
      onClose={onClose}
      footer={
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} disabled={isBusy} onClick={onClose}>
            취소
          </button>
          <button type="button" className={styles.primary} disabled={isBusy} onClick={handleCancel}>
            {isBusy ? "해지 중…" : "해지하기"}
          </button>
        </div>
      }
    >
      <div className={styles.summary}>
        <div className={styles.row}>
          <span>상품</span>
          <b>{subscription.productName}</b>
        </div>
        {!endsNow && (
          <div className={styles.row}>
            <span>쓸 수 있는 날</span>
            <b>{formatKoreanDate(subscription.currentPeriodEnd)}까지</b>
          </div>
        )}
        <div className={styles.row}>
          <span>다음 결제</span>
          <b>없음</b>
        </div>
        <p>
          무료로 바뀌면 페르소나 {FREE_PERSONA_LIMIT}명과 이야기할 수 있어요. 나머지는 지워지지 않고, 다시 구독하면
          이어져요.
        </p>
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </PopupDialog>
  );
}
