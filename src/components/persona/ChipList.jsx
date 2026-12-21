import styles from "./CategoryChipGroup.module.css";

/**
 * 입력칸 하나로 직접 적는 묶음(관계)의 "+ 직접 입력" 칩이다.
 * 펼쳤을 때는 켜고 끄는 칩이고, 접혔을 때는 적은 이름을 고른 칩처럼 보여준다. 누르면 묶음을 펼친다.
 */
function CustomToggleChip({ isOpen, isCustomOn, customName, onCustomToggle, onOpenChange }) {
  if (isOpen) {
    return (
      <button
        type="button"
        aria-pressed={isCustomOn}
        className={isCustomOn ? styles.chipSelected : styles.addChip}
        onClick={onCustomToggle}
      >
        + 직접 입력
      </button>
    );
  }
  if (!isCustomOn || !customName.trim()) return null;
  return (
    <button type="button" className={styles.chipSelected} onClick={() => onOpenChange(true)}>
      {customName.trim()}
    </button>
  );
}

/**
 * 칩 버튼 줄이다. CategoryChipGroup이 보여줄 칩(chips)을 골라서 넘긴다.
 * 끝에는 묶음에 따라 관계용 켜고 끄는 칩(customToggle)이나 성격용 "+ 직접 입력" 칩(onStartAdding)이 붙는다.
 */
export default function ChipList({
  chips,
  selected,
  isOpen,
  onToggle,
  onOpenChange,
  customToggle,
  onStartAdding,
}) {
  return (
    <div className={styles.chips}>
      {chips.map((chip) => {
        const isSelected = selected.includes(chip.name);
        return (
          <button
            key={chip.key}
            type="button"
            aria-pressed={isSelected}
            className={isSelected ? styles.chipSelected : styles.chip}
            // 접혔을 때 누르면 선택을 풀지 않고 펼친다. 실수로 풀리는걸 막는다.
            onClick={() => (isOpen ? onToggle(chip.name) : onOpenChange(true))}
          >
            {chip.name}
          </button>
        );
      })}
      {customToggle && (
        <CustomToggleChip isOpen={isOpen} onOpenChange={onOpenChange} {...customToggle} />
      )}
      {onStartAdding && (
        <button type="button" className={styles.addChip} onClick={onStartAdding}>
          + 직접 입력
        </button>
      )}
    </div>
  );
}
