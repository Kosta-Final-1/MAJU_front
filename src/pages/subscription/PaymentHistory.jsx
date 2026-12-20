import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

const NOTICE_MS = 2000;

/**
 * 결제 내역(M_History). 구독·결제 API가 없어서 모든 회원이 "무료 · 결제 내역 없음" 상태다.
 * 그래서 해지(Pop16)·환불(Pop17)·완료(Pop18) 팝업은 열 수 없고, 와이어프레임의 무료 상태 안내 문구만 보여준다.
 */
export default function PaymentHistory() {
  const [notice, setNotice] = useState("");
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const showNotice = (message) => {
    setNotice(message);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(""), NOTICE_MS);
  };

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
      <p className={styles.status}>무료 회원 · 결제 내역 없음</p>
      <p className={styles.noticeBox}>유료 이용 시 상품명·결제일·금액·결과·이용 종료일을 표시해요.</p>
      <Link to={SUBSCRIPTION_PATH} replace className={styles.card}>
        <span className={styles.cardText}>
          <strong>구독 상태</strong>
          <small>무료</small>
        </span>
        <span className={styles.openLabel}>열기</span>
      </Link>
      <button type="button" className={styles.card} onClick={() => showNotice("환불할 결제 내역이 없어요")}>
        <span className={styles.cardText}>
          <strong>취소·환불 신청</strong>
          <small>가능 여부 확인 후 처리</small>
        </span>
        <span className={styles.openLabel}>열기</span>
      </button>
      <button type="button" className={styles.card} onClick={() => showNotice("해지할 유료 구독이 없어요")}>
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
