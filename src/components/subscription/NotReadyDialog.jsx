import PopupDialog from "../common/PopupDialog.jsx";
import styles from "./SubscriptionSheet.module.css";

/** 구독·결제 기능이 아직 없을 때 띄우는 안내. 결제가 된 것처럼 보이지 않게 확인 버튼 하나만 둔다. */
export default function NotReadyDialog({ title, message, onClose }) {
  return (
    <PopupDialog
      title={title}
      description={message}
      onClose={onClose}
      footer={
        <button type="button" className={styles.primary} style={{ width: "100%" }} onClick={onClose}>
          확인
        </button>
      }
    />
  );
}
