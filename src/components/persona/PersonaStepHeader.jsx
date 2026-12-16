import styles from "./PersonaStepHeader.module.css";

const TITLE = "페르소나 프로필 만들기";

/**만들기 단계마다 위쪽에 똑같이 보이는 제목과 진행 막대를 그린다. */
export default function PersonaStepHeader({ currentStep, totalSteps, stepLabel, onBack }) {
  // [1, 2, ..., totalSteps] 배열을 만든다. 진행 막대를 칸 수만큼 그리는 데 쓴다.
  const steps = Array.from({ length: totalSteps }, (_, index) => index + 1);
  return (
    <header className={styles.header}>
      <button type="button" className={styles.backButton} aria-label="뒤로가기" onClick={onBack}>
        ‹
      </button>
      <h1 className={styles.title}>{TITLE}</h1>
      <div className={styles.progress} aria-hidden="true">
        {steps.map((step) => (
          <span key={step} className={step <= currentStep ? styles.barActive : styles.bar} />
        ))}
      </div>
      <p className={styles.stepText}>
        그 사람 {currentStep} / {totalSteps} · {stepLabel}
      </p>
    </header>
  );
}
