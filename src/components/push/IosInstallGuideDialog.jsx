import PopupDialog from "../common/PopupDialog.jsx";
import styles from "./IosInstallGuideDialog.module.css";

/** 사파리 공유 버튼과 같은 모양(네모에 위쪽 화살표)이다. 글로 설명하는 것보다 찾기 쉽다. */
function ShareIcon() {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="공유"
    >
      <path d="M12 15V3" />
      <path d="M8 7l4-4 4 4" />
      <path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" />
    </svg>
  );
}

/**
 * 아이폰 사파리 탭에서 알림을 켜려 할 때 띄우는 안내다.
 * 아이폰은 홈 화면에 추가한 앱에서만 푸시를 받을 수 있어, 추가하는 방법을 순서대로 보여준다.
 */
export default function IosInstallGuideDialog({ onClose }) {
  return (
    <PopupDialog
      title="홈 화면에 추가해 주세요"
      description="아이폰은 홈 화면에 추가한 앱에서만 알림을 받을 수 있어요."
      onClose={onClose}
      footer={
        <button type="button" className={styles.confirm} onClick={onClose}>
          확인
        </button>
      }
    >
      <ol className={styles.steps}>
        <li>
          사파리 아래쪽 공유 버튼 <ShareIcon />을 눌러요.
        </li>
        <li>목록에서 "홈 화면에 추가"를 눌러요.</li>
        <li>홈 화면에 생긴 MAJU 아이콘으로 열고, 마이 설정에서 알림을 켜요.</li>
      </ol>
    </PopupDialog>
  );
}
