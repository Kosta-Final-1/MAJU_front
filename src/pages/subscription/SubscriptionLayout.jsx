import { Link } from "react-router-dom";
import styles from "./Subscription.module.css";

/** 구독 화면 세 개가 함께 쓰는 틀: 위 헤더(뒤로·제목), 가운데 스크롤 본문, 아래 버튼 자리. */
export default function SubscriptionLayout({ title, backTo, breadcrumb, footer, children }) {
  return (
    <main className={`phone ${styles.page}`}>
      <header className={styles.header}>
        <Link to={backTo} replace aria-label="뒤로" className={styles.backLink}>
          ‹
        </Link>
        <h1>{title}</h1>
      </header>
      <div className={styles.body}>
        <p className={styles.breadcrumb}>{breadcrumb}</p>
        {children}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </main>
  );
}
