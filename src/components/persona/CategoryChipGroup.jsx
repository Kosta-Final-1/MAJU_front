import { useId } from "react";
import styles from "./CategoryChipGroup.module.css";

/** 관계·성격 같은 선택지 묶음 하나를 칩 버튼으로 그린다. 여러 개를 고를 수 있다. */
export default function CategoryChipGroup({ legend, options, selected, onToggle, errorMessage }) {
  // 관계·성격 묶음이 한 화면에 같이 있어서 에러 문구 id가 겹치지 않게 만든다.
  const errorId = useId();

  return (
    <fieldset
      className={styles.fieldset}
      aria-describedby={errorMessage ? errorId : undefined}
    >
      <legend className={styles.legend}>{legend}</legend>
      {options.length === 0 ? (
        <p className={styles.empty}>선택할 항목이 없어요.</p>
      ) : (
        <div className={styles.chips}>
          {options.map((option) => {
            const isSelected = selected.includes(option.name);
            return (
              <button
                key={option.categoryId}
                type="button"
                aria-pressed={isSelected}
                className={isSelected ? styles.chipSelected : styles.chip}
                onClick={() => onToggle(option.name)}
              >
                {option.name}
              </button>
            );
          })}
        </div>
      )}
      {errorMessage && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
    </fieldset>
  );
}
