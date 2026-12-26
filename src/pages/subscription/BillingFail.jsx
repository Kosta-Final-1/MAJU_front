import { useSearchParams } from "react-router-dom";
import SlideLink from "../../components/common/SlideLink.jsx";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

// 사용자가 카드 등록창을 직접 닫았을 때 토스가 보내는 코드
const CANCELED_CODES = ["PAY_PROCESS_CANCELED", "USER_CANCEL"];

/**
 * 토스 카드 등록창의 실패 주소. 토스가 ?code=…&message=…를 붙여 준다.
 * 카드 등록 단계라 결제는 되지 않았다. 안내만 하고 구독 관리로 돌려보낸다.
 */
export default function BillingFail() {
  const [params] = useSearchParams();
  const code = params.get("code");
  const isCanceled = CANCELED_CODES.includes(code);
  // 토스가 보낸 메시지는 그대로 글자로만 보여 준다(HTML로 넣지 않음).
  const tossMessage = params.get("message");

  return (
    <SubscriptionLayout
      title="결제"
      backTo={SUBSCRIPTION_PATH}
      footer={
        <SlideLink to={SUBSCRIPTION_PATH} replace isBack className={styles.primaryButton}>
          구독 관리로
        </SlideLink>
      }
    >
      <div className={styles.result}>
        <p role="status" className={styles.resultTitle}>
          {isCanceled ? "카드 등록을 취소했어요" : "카드를 등록하지 못했어요"}
        </p>
        <p>
          결제는 이루어지지 않았어요. 구독 관리에서 다시 시도할 수 있어요.
          {!isCanceled && tossMessage && (
            <>
              <br />
              사유: {tossMessage}
            </>
          )}
        </p>
      </div>
    </SubscriptionLayout>
  );
}
