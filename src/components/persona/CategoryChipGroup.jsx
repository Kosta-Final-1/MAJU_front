import { useId, useState } from "react";
import CustomChipInput from "./CustomChipInput.jsx";
import styles from "./CategoryChipGroup.module.css";

/**
 * 목록 칩 뒤에, 고른 이름 중 목록에 없는 것(직접 추가했거나 초안에서 불러온 것)을 칩으로 붙인다.
 * 직접 추가한 이름도 고른 배열에 그대로 들어 있어서, 따로 저장하지 않고 여기서 골라내 그린다.
 */
const buildChips = (options, selected) => {
  const optionNames = options.map((option) => option.name);
  const customChips = selected
    .filter((name) => !optionNames.includes(name))
    .map((name) => ({ key: `custom-${name}`, name }));
  return [...options.map((option) => ({ key: option.categoryId, name: option.name })), ...customChips];
};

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
 * 관계·성격 같은 선택지 묶음 하나를 칩 버튼으로 그린다. 여러 개를 고를 수 있다.
 * 직접 입력은 두 가지다. onAddCustom을 넘기면 "추가"로 칩이 늘어나고(성격),
 * onCustomToggle을 넘기면 켜고 끄는 칩과 children으로 받은 입력칸이 보인다(관계).
 */
export default function CategoryChipGroup({
  title,
  options,
  selected,
  onToggle,
  errorMessage,
  isOpen,
  onOpenChange,
  isRequired,
  onAddCustom,
  customPlaceholder,
  isCustomOn = false,
  customName = "",
  onCustomToggle,
  children,
}) {
  // 관계·성격 묶음이 한 화면에 같이 있어서 에러 문구 id가 겹치지 않게 만든다.
  const errorId = useId();
  // 머리줄 버튼이 여닫는 영역을 가리킬 때 쓴다.
  const bodyId = useId();
  // "+ 직접 입력"을 눌러 입력칸을 연 상태인지. 묶음을 접으면 입력칸도 같이 숨는다.
  const [isAdding, setIsAdding] = useState(false);
  const chips = buildChips(options, selected);
  // 접혔을 때는 고른 칩만 보여준다.
  const visibleChips = isOpen ? chips : chips.filter((chip) => selected.includes(chip.name));
  const canAddCustom = isOpen && Boolean(onAddCustom);
  // 직접 적은 관계가 있으면 칩을 안 골라도 고른 것이 있는 것으로 본다.
  const hasCustomName = isCustomOn && Boolean(customName.trim());
  const hasAnyChoice = chips.length > 0 || Boolean(onAddCustom) || Boolean(onCustomToggle);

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
        {!isOpen && selected.length === 0 && !hasCustomName ? (
          <button type="button" className={styles.placeholder} onClick={() => onOpenChange(true)}>
            아직 고르지 않았어요 · 눌러서 골라요
          </button>
        ) : !hasAnyChoice ? (
          <p className={styles.empty}>선택할 항목이 없어요.</p>
        ) : (
          <div className={styles.chips}>
            {visibleChips.map((chip) => {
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
            {onCustomToggle && (
              <CustomToggleChip
                isOpen={isOpen}
                isCustomOn={isCustomOn}
                customName={customName}
                onCustomToggle={onCustomToggle}
                onOpenChange={onOpenChange}
              />
            )}
            {canAddCustom && !isAdding && (
              <button type="button" className={styles.addChip} onClick={() => setIsAdding(true)}>
                + 직접 입력
              </button>
            )}
          </div>
        )}
        {canAddCustom && isAdding && (
          <CustomChipInput
            existingNames={chips.map((chip) => chip.name)}
            placeholder={customPlaceholder}
            onAdd={onAddCustom}
            onClose={() => setIsAdding(false)}
          />
        )}
        {isOpen && isCustomOn && children}
      </div>
      {errorMessage && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
    </fieldset>
  );
}
