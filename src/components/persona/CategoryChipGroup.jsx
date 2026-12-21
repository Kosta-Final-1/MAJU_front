import { useId, useState } from "react";
import { buildChips } from "../../utils/persona/buildChips.js";
import ChipGroupHeader from "./ChipGroupHeader.jsx";
import ChipList from "./ChipList.jsx";
import CustomChipInput from "./CustomChipInput.jsx";
import styles from "./CategoryChipGroup.module.css";

/**
 * 관계·성격 같은 선택지 묶음 하나를 칩 버튼으로 그린다. 여러 개를 고를 수 있다.
 * 직접 입력은 두 가지다. onAddCustom을 넘기면 "추가"로 칩이 늘어나고(성격),
 * customToggle({ isCustomOn, customName, onCustomToggle })을 넘기면 켜고 끄는 칩과 children으로 받은 입력칸이 보인다(관계).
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
  customToggle,
  children,
}) {
  // 관계·성격 묶음이 한 화면에 같이 있어서 에러 문구 id가 겹치지 않게 만든다.
  const errorId = useId();
  // 머리줄 버튼이 여닫는 영역을 가리킬 때 쓴다.
  const bodyId = useId();
  // "+ 직접 입력"을 눌러 입력칸을 연 상태인지. 묶음을 접으면 입력칸도 같이 숨는다.
  const [isAdding, setIsAdding] = useState(false);
  const chips = buildChips(options, selected);
  const canAddCustom = isOpen && Boolean(onAddCustom);
  // 직접 적은 관계가 있으면 칩을 안 골라도 고른 것이 있는 것으로 본다.
  const hasCustomName = Boolean(customToggle?.isCustomOn && customToggle.customName.trim());
  const isEmptyClosed = !isOpen && selected.length === 0 && !hasCustomName;
  const hasAnyChoice = chips.length > 0 || Boolean(onAddCustom) || Boolean(customToggle);

  return (
    <fieldset className={styles.fieldset} aria-describedby={errorMessage ? errorId : undefined}>
      <legend className={styles.legend}>
        <ChipGroupHeader {...{ title, isRequired, isOpen, bodyId, onOpenChange }} />
      </legend>
      <div id={bodyId}>
        {isEmptyClosed ? (
          <button type="button" className={styles.placeholder} onClick={() => onOpenChange(true)}>
            아직 고르지 않았어요 · 눌러서 골라요
          </button>
        ) : !hasAnyChoice ? (
          <p className={styles.empty}>선택할 항목이 없어요.</p>
        ) : (
          <ChipList
            // 접혔을 때는 고른 칩만 보여준다.
            chips={isOpen ? chips : chips.filter((chip) => selected.includes(chip.name))}
            {...{ selected, isOpen, onToggle, onOpenChange, customToggle }}
            onStartAdding={canAddCustom && !isAdding ? () => setIsAdding(true) : undefined}
          />
        )}
        {canAddCustom && isAdding && (
          <CustomChipInput
            existingNames={chips.map((chip) => chip.name)}
            placeholder={customPlaceholder}
            onAdd={onAddCustom}
            onClose={() => setIsAdding(false)}
          />
        )}
        {isOpen && customToggle?.isCustomOn && children}
      </div>
      {errorMessage && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
    </fieldset>
  );
}
