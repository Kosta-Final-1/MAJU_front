import { useId } from "react";
import styles from "./CategoryChipGroup.module.css";

/** 관계·성격 같은 선택지 묶음 하나를 칩 버튼으로 그린다. 여러 개를 고를 수 있다. */
export default function CategoryChipGroup({
  title,
  options,
  selected,
  onToggle,
  errorMessage,
  isOpen,
  onOpenChange,
  isRequired,
}) {
  // 관계·성격 묶음이 한 화면에 같이 있어서 에러 문구 id가 겹치지 않게 만든다.
  const errorId = useId();
  //머리줄 버튼이 여닫는 영역을 가리킬 때 쓴다.
  const bodyId = useId();
  //접혔을 때는 고른 칩만 보여준다.
  const visibleOptions = isOpen
    ? options
    : options.filter((option) => selected.includes(option.name));

  return (
    <fieldset className={styles.fieldset} aria-describedby={errorMessage ? errorId : undefined}>
      <legend className={styles.legend}>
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
      </legend>
      <div id={bodyId}>
        {!isOpen && selected.length === 0 ? (
          <button type="button" className={styles.placeholder} onClick={() => onOpenChange(true)}>
            아직 고르지 않았어요 · 눌러서 골라요
          </button>
        ) : options.length === 0 ? (
          <p className={styles.empty}>선택할 항목이 없어요.</p>
        ) : (
          <div className={styles.chips}>
            {visibleOptions.map((option) => {
              const isSelected = selected.includes(option.name);
              return (
                <button
                  key={option.categoryId}
                  type="button"
                  aria-pressed={isSelected}
                  className={isSelected ? styles.chipSelected : styles.chip}
                  // 접혔을 때 누르면 선택을 풀지 않고 펼친다. 실수로 풀리는걸 막는다.
                  onClick={() => (isOpen ? onToggle(option.name) : onOpenChange(true))}
                >
                  {option.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {errorMessage && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
    </fieldset>
  );
}
