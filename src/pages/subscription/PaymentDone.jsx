import SettingIcon from "../../components/common/SettingIcon.jsx";
import SlideLink from "../../components/common/SlideLink.jsx";
import screenStyles from "../../components/common/settingsScreen.module.css";
import TicketFaces from "../../components/subscription/TicketFaces.jsx";
import ticketStyles from "../../components/subscription/Ticket.module.css";
import { PAID_PERSONA_LIMIT, SUBSCRIPTION_PATH, formatKoreanDate } from "../../utils/subscription/subscriptionPlans.js";
import styles from "./PaymentDone.module.css";

const TITLE = "결제가 끝났어요";

/**
 * 결제 완료 화면. 티켓 두 조각이 붙고 체크 도장이 찍힌 뒤 제목이 한 글자씩 나온다.
 * 구독 정보(subscription)를 못 받았으면 상품 이름과 이용 기한 없이 보여준다.
 */
export default function PaymentDone({ subscription }) {
  const limit = subscription?.personaLimit ?? PAID_PERSONA_LIMIT;
  const endDate = subscription?.currentPeriodEnd;

  return (
    <main className={`${screenStyles.screen} ${styles.screen}`}>
      <div className={`${ticketStyles.paid} ${styles.ticket}`}>
        <TicketFaces
          title={subscription?.productName ?? "유료"}
          text={`페르소나 ${limit}명까지 함께해요`}
          note={endDate ? `${formatKoreanDate(endDate)}까지` : ""}
          side={<span className={styles.stamp}><SettingIcon name="check" size={34} /></span>}
        />
      </div>
      <div role="status" className={styles.copy}>
        <h1 aria-label={TITLE}>
          {[...TITLE].map((letter, index) => (
            <span key={index} aria-hidden="true" style={{ "--order": index }}>{letter}</span>
          ))}
        </h1>
        <p>
          이제 페르소나 {limit}명과
          <br />
          함께할 수 있어요
        </p>
      </div>
      <SlideLink to={SUBSCRIPTION_PATH} replace isBack className={styles.confirm}>
        확인
      </SlideLink>
    </main>
  );
}
