import StatusMessage from "../StatusMessage.jsx";
import styles from "./CreateScreen.module.css";

/** 관계·성격·말투 선택지를 불러오는 중이거나 실패했을 때 고르는 칸 대신 보여준다. */
export default function CategoryStatus({ categoryState }) {
  return (
    <div className={styles.notice}>
      {categoryState.hasError ? (
        <StatusMessage
          message="선택지를 불러오지 못했어요."
          isError
          actionLabel="다시 시도"
          onAction={categoryState.retry}
        />
      ) : (
        <StatusMessage message="선택지를 불러오는 중이에요." />
      )}
    </div>
  );
}
