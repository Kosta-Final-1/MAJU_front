import styles from "./CategoryChipGroup.module.css";

/**
 * 칩 묶음의 머리줄이다. 눌러서 묶음을 펼치고 접는다. CategoryChipGroup의 legend 안에 들어간다.
 * aria-expanded로 펼침 상태를, aria-controls로 여닫는 영역(bodyId)을 화면 낭독기에 알려준다.
 */
export default function ChipGroupHeader({ title, isRequired, isOpen, bodyId, onOpenChange }) {
  return (
    <button
      type="button"
      className={isOpen ? styles.headerOpen : styles.header}
      aria-expanded={isOpen}
      aria-controls={bodyId}
      onClick={() => onOpenChange(!isOpen)}
    >
      <span>
        {title} {isRequired && "*"}
        <span className={styles.hint}> (복수 선택 가능)</span>
      </span>
      <span className={styles.toggleText}>{isOpen ? "접기 ⌃" : "펼치기 ⌄"}</span>
    </button>
  );
}
