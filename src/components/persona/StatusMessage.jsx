import styles from "./StatusMessage.module.css";

/**
 * 불러오는 중이나 실패를 알려주는 안내 문구다. 초안·선택지를 불러올 때 폼이나 칩 자리에 대신 보여준다.
 * isError면 화면 낭독기가 바로 읽도록 alert로, 아니면 기다리는 중이라 status로 알린다.
 * actionLabel과 onAction을 넘기면 "다시 시도" 같은 버튼이 문구 아래에 붙는다.
 */
export default function StatusMessage({ message, isError = false, actionLabel, onAction }) {
  return (
    <div className={styles.status}>
      <p role={isError ? "alert" : "status"}>{message}</p>
      {actionLabel && (
        <button type="button" className={styles.retryButton} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
