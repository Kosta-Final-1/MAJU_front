import { useState } from "react";
import PopupDialog from "../common/PopupDialog.jsx";
import useSubscriptionProducts from "../../hooks/subscription/useSubscriptionProducts.js";
import { PAID_PERSONA_LIMIT, formatCycle, formatPrice } from "../../utils/subscription/subscriptionPlans.js";
import SettingIcon from "../common/SettingIcon.jsx";
import TicketFaces from "./TicketFaces.jsx";
import styles from "./SubscriptionSheet.module.css";
import ticketStyles from "./Ticket.module.css";

/**
 * 유료로 바꾸기 · 상품 선택 시트(Pop13). 상품은 서버에서 받는다.
 * 상품을 고르면 onNext(고른 상품, 전체 상품 목록)로 약관 시트를 연다. 약관에 상품별 가격을 보여 주려고 목록도 넘긴다.
 */
export default function PlanSheet({ initialProductId, onNext, onClose }) {
  const { products, loadError, retry } = useSubscriptionProducts();
  const [pickedId, setPickedId] = useState(initialProductId ?? null);
  // 고른 적이 없으면 첫 상품을 고른 것으로 본다.
  const productId = pickedId ?? products?.[0]?.productId ?? null;
  const picked = products?.find((product) => product.productId === productId) ?? null;

  const footer = (
    <div className={styles.actions}>
      <button type="button" className={styles.cancel} onClick={onClose}>
        취소
      </button>
      <button type="button" className={styles.primary} disabled={!picked} onClick={() => onNext(picked, products)}>
        다음 · 약관 확인
      </button>
    </div>
  );

  return (
    <PopupDialog
      variant="sheet"
      title="얼마 동안 함께할까요?"
      dismissOnBackdrop
      onClose={onClose}
      footer={footer}
    >
      {loadError && (
        <p role="alert" className={styles.hint}>
          {loadError}{" "}
          <button type="button" className={styles.cancel} onClick={retry}>
            다시 불러오기
          </button>
        </p>
      )}
      {!loadError && !products && <p className={styles.hint}>상품을 불러오는 중…</p>}
      {products && products.length === 0 && <p className={styles.hint}>지금은 고를 수 있는 상품이 없어요.</p>}
      {products && products.length > 0 && (
        <fieldset className={styles.plans}>
          <legend className={styles.srOnly}>상품</legend>
          {products.map((product) => (
            <label key={product.productId} className={`${ticketStyles.paid} ${ticketStyles.choice}`}>
              <input
                type="radio"
                name="plan"
                value={product.productId}
                checked={product.productId === productId}
                onChange={() => setPickedId(product.productId)}
              />
              <TicketFaces
                title={product.productName}
                text={`${formatCycle(product.periodMonths)} 자동으로 이어져요`}
                note={`페르소나 ${product.personaLimit ?? PAID_PERSONA_LIMIT}명`}
                side={
                  <>
                    <span className={ticketStyles.check}><SettingIcon name="check" size={18} /></span>
                    {formatPrice(product.price)}
                  </>
                }
              />
            </label>
          ))}
        </fieldset>
      )}
    </PopupDialog>
  );
}
