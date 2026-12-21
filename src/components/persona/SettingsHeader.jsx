import styles from "../memory/Memory.module.css";

/** 설정 화면 맨 위의 뒤로가기와 제목 줄이다. 만들기 단계처럼 진행 막대는 없다. */
export default function SettingsHeader({ title, onBack }) {
  return (
    <header className={styles.topBar}>
      <button type="button" className={styles.backButton} aria-label="뒤로가기" onClick={onBack}>
        ‹
      </button>
      <h1 className={styles.topTitle}>{title}</h1>
    </header>
  );
}
