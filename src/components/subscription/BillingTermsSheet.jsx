import { useState } from "react";
import PopupDialog from "../common/PopupDialog.jsx";
import {
  FREE_PERSONA_LIMIT,
  PAID_PERSONA_LIMIT,
  formatCycle,
  formatPrice,
} from "../../utils/subscription/subscriptionPlans.js";
import styles from "./SubscriptionSheet.module.css";

/** 정해지지 않은 값. 와이어프레임처럼 노란 표시로 남겨 둔다. */
function Pending({ children }) {
  return <span className={styles.pending}>{children}</span>;
}

/**
 * 유료 서비스 · 정기결제 약관 시트(T06). 고른 상품을 위에 보여주고, 필수 동의 한 개를 받는다.
 * "동의하고 결제하기"는 onPay를 부른다. 부모가 카드 등록 준비(prepare) 후 토스 카드 등록창을 띄운다.
 * plan·products는 서버 상품 응답 그대로다. isPaying이면 버튼을 막아 두 번 누르지 못하게 한다.
 */
export default function BillingTermsSheet({ plan, products = [], isPaying = false, onPay, onClose }) {
  const [isAgreed, setIsAgreed] = useState(false);
  const cycle = formatCycle(plan.periodMonths);
  const personaLimit = plan.personaLimit ?? PAID_PERSONA_LIMIT;

  const footer = (
    <div className={styles.footer}>
      <label className={styles.agree}>
        <input type="checkbox" checked={isAgreed} onChange={(event) => setIsAgreed(event.target.checked)} />
        <span>[필수] 상품, 금액, 자동 갱신, 해지·환불 기준을 확인했고 정기결제에 동의합니다.</span>
      </label>
      <button type="button" className={styles.primary} disabled={!isAgreed || isPaying} onClick={onPay}>
        {isPaying ? "결제 화면 여는 중…" : "동의하고 결제하기"}
      </button>
      <p className={styles.hint}>
        {isAgreed ? "누르면 토스페이먼츠 카드 등록 화면으로 넘어가요" : "체크하면 버튼이 켜져요"}
      </p>
    </div>
  );

  return (
    <PopupDialog variant="sheet" title="유료 서비스 · 정기결제 약관" dismissOnBackdrop onClose={onClose} footer={footer}>
      <div className={styles.summary}>
        <span className={styles.summaryLabel}>결제할 상품</span>
        <strong className={styles.summaryName}>{plan.productName}</strong>
        <div className={styles.row}>
          <span>총 금액 (부가세 포함)</span>
          <b>{formatPrice(plan.price)}</b>
        </div>
        <div className={styles.row}>
          <span>다음 결제일</span>
          <b>{cycle} 같은 날</b>
        </div>
        <p>해지하지 않으면 {cycle} 같은 날 자동으로 결제돼요.</p>
      </div>
      <div className={styles.terms}>
        <h3>제1조 (상품)</h3>
        <ul>
          {products.map((product) => (
            <li key={product.productId}>
              {product.productName}: {formatPrice(product.price)} (부가세 포함), {formatCycle(product.periodMonths)} 같은 날
              결제. 페르소나 {product.personaLimit ?? personaLimit}개.
            </li>
          ))}
        </ul>
        <h3>제2조 (결제와 자동 갱신)</h3>
        <ol>
          <li>결제는 토스페이먼츠를 통해 이루어지며, 운영자는 카드번호를 저장하지 않습니다.</li>
          <li>구독은 해지하지 않으면 결제 주기마다 자동으로 갱신되고 같은 금액이 결제됩니다.</li>
          <li>다음 결제일과 금액은 마이 › 구독·결제에서 언제든 확인할 수 있습니다.</li>
        </ol>
        <h3>제3조 (가격 변경)</h3>
        <p>
          구독 가격을 올릴 때는 올린 가격으로 첫 결제하기 30일 전까지 알리고, 회원의 동의를 받은 경우에만 올린
          가격으로 결제합니다. 동의하지 않으면 구독은 그 결제 주기가 끝날 때 해지됩니다.
        </p>
        <h3>제4조 (해지)</h3>
        <ol>
          <li>회원은 마이 › 구독·결제에서 가입할 때와 같은 방법으로, 추가 인증이나 설문 없이 언제든 해지할 수 있습니다.</li>
          <li>해지하면 다음 결제부터 결제되지 않고, 이미 결제한 기간이 끝날 때까지 유료 기능을 쓸 수 있습니다.</li>
          <li>
            유료 기간이 끝나면 회원이 고른 페르소나 {FREE_PERSONA_LIMIT}개만 쓸 수 있습니다. 나머지 페르소나는 지우지
            않고 잠금 상태로 보관하며, 다시 구독하면 이어서 대화할 수 있습니다.
          </li>
        </ol>
        <h3>제5조 (청약철회와 환불)</h3>
        <ol>
          <li>결제한 날부터 7일 안에 유료 기능을 쓰지 않았다면 전액 환불합니다.</li>
          <li>유료 기능을 이미 쓴 뒤 환불을 요청하면 <Pending>[환불 기준]</Pending>으로 처리합니다.</li>
          <li>서비스 장애로 유료 기능을 쓸 수 없었던 기간은 이용 기간을 늘리거나 환불합니다.</li>
          <li>환불은 신청을 받은 날부터 3영업일 안에 결제한 방법으로 돌려드립니다.</li>
        </ol>
        <h3>제6조 (미성년자 결제)</h3>
        <p>만 19세 미만 회원이 법정대리인의 동의 없이 결제한 경우, 본인 또는 법정대리인이 결제를 취소할 수 있습니다.</p>
      </div>
    </PopupDialog>
  );
}
