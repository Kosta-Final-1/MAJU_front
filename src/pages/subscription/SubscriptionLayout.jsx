import { slideToPage } from "../../components/common/pageSlide.js";
import screenStyles from "../../components/common/settingsScreen.module.css";
import SettingsHeader from "../../components/persona/SettingsHeader.jsx";
import useGoBack from "../../hooks/common/useGoBack.js";
import styles from "./Subscription.module.css";

/** 구독·결제 화면이 함께 쓰는 틀: 위 제목 줄, 가운데 본문, 아래 버튼 자리. */
export default function SubscriptionLayout({ title, backTo, footer, children }) {
  // backTo는 주소로 바로 열었을 때만 쓴다. 보통은 들어온 화면(마주 홈·마이 홈·마이 설정)으로 돌아간다.
  const { goBack } = useGoBack(backTo);
  return (
    <main className={screenStyles.screen}>
      <SettingsHeader title={title} onBack={() => slideToPage(goBack, true)} />
      {children}
      {footer && <div className={styles.footer}>{footer}</div>}
    </main>
  );
}
