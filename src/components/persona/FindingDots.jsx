import styles from "./FindingDots.module.css";

/** 말투를 찾는 중이라는 표시. 점 셋이 차례로 밝아진다. */
export default function FindingDots({ children }) {
  return (
    <span className={styles.finding}>
      <span className={styles.dots} aria-hidden="true">
        <i></i>
        <i></i>
        <i></i>
      </span>
      {children}
    </span>
  );
}
