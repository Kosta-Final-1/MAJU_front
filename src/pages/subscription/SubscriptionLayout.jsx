import { Link } from "react-router-dom";
import useGoBack from "../../hooks/common/useGoBack.js";
import styles from "./Subscription.module.css";

/** 구독 화면 세 개가 함께 쓰는 틀: 위 헤더(뒤로·제목), 가운데 스크롤 본문, 아래 버튼 자리. */
export default function SubscriptionLayout({ title, backTo, breadcrumb, footer, children }) {
  // backTo는 주소로 바로 열었을 때만 쓴다. 보통은 들어온 화면(마주 홈·마이 홈·마이 설정)으로 돌아간다.
  const { handleBackLinkClick } = useGoBack(backTo);
  return (
    <main className={`phone ${styles.page}`}>
      <header className={styles.header}>
        <Link to={backTo} replace onClick={handleBackLinkClick} aria-label="뒤로" className={styles.backLink}>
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
