import styles from "./StepFooter.module.css";

/**
 * 만들기 단계 화면 맨 아래의 "이전/다음" 버튼 줄이다. "다음"은 form 제출 버튼이다.
 * 실패 문구가 버튼 바로 위에 붙어 있도록 버튼 줄과 함께 묶어서 아래로 민다.
 * backLabel·nextLabel로 버튼 글자를 바꿀 수 있다(예: 5단계의 "설정 수정", "대화체 미리보기").
 */
export default function StepFooter({
  submitError,
  isSubmitting,
  onBack,
  backLabel = "이전",
  nextLabel = "다음",
}) {
  return (
    <div className={styles.footer}>
      {submitError && (
        <p role="alert" className={styles.error}>
          {submitError}
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.prevButton} onClick={onBack}>
          {backLabel}
        </button>
        {/* 저장하는 동안 다시 누르지 못하게 막고, 기다리는 중임을 글자로 알려준다. */}
        <button type="submit" className={styles.nextButton} disabled={isSubmitting}>
          {isSubmitting ? "저장 중…" : nextLabel}
        </button>
      </div>
    </div>
  );
}
