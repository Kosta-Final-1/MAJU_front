import { useState } from "react";
import PopupDialog from "../common/PopupDialog.jsx";
import { PAID_PERSONA_LIMIT, PLANS } from "../../utils/subscription/subscriptionPlans.js";
import styles from "./SubscriptionSheet.module.css";

/** 유료로 바꾸기 · 상품 선택 시트(Pop13). 상품을 고르면 onNext(고른 상품)로 약관 시트를 연다. */
export default function PlanSheet({ initialPlanId = PLANS[0].id, onNext, onClose }) {
  const [planId, setPlanId] = useState(initialPlanId);

  const footer = (
    <div className={styles.actions}>
      <button type="button" className={styles.cancel} onClick={onClose}>
        취소
      </button>
      <button type="button" className={styles.primary} onClick={() => onNext(PLANS.find((plan) => plan.id === planId))}>
        다음 · 약관 확인
      </button>
    </div>
  );

  return (
    <PopupDialog
      variant="sheet"
      title="유료로 바꾸기"
      description={`페르소나를 최대 ${PAID_PERSONA_LIMIT}개까지 만들 수 있어요. 상품을 고르면 정기결제 약관을 확인해요.`}
      dismissOnBackdrop
      onClose={onClose}
      footer={footer}
    >
      <fieldset className={styles.plans}>
        <legend className={styles.srOnly}>상품</legend>
        {PLANS.map((plan) => (
          <label key={plan.id} className={`${styles.plan} ${plan.id === planId ? styles.planSelected : ""}`}>
            <input type="radio" name="plan" value={plan.id} checked={plan.id === planId} onChange={() => setPlanId(plan.id)} />
            <span className={styles.planName}>{plan.name}</span>
            <span className={styles.planPrice}>{plan.price}</span>
          </label>
        ))}
      </fieldset>
    </PopupDialog>
  );
}
