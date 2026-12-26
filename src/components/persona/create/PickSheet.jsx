import { useId, useState } from "react";
import { buildChips } from "../../../utils/persona/buildChips.js";
import { validateCustomChip } from "../../../utils/persona/validateCustomChip.js";
import GlassSheet from "../../common/GlassSheet.jsx";
import styles from "./Pick.module.css";

/** 눌리는 선택지 하나다. 고르면 살구색으로 바뀌며 안으로 쏙 들어간다. */
export function Chip({ name, isSelected, onClick }) {
  return (
    <button type="button" className={styles.chip} data-name={name} aria-pressed={isSelected} onClick={onClick}>
      {name}
    </button>
  );
}

/** 목록에 없는 이름을 적는 칸이다. 검사를 통과하면 onAdd로 넘긴다. */
function CustomField({ initialValue, otherNames, placeholder, onAdd }) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState("");
  const errorId = useId();

  const handleAdd = () => {
    const message = validateCustomChip(value, otherNames);
    if (message) setError(message);
    else onAdd(value.trim());
  };

  return (
    <>
      <div className={styles.customRow}>
        <input
          className={styles.customInput}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) handleAdd();
          }}
          placeholder={placeholder}
          aria-label="직접 입력할 이름"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          autoFocus
        />
        <button type="button" className={styles.addButton} onClick={handleAdd}>
          추가
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </>
  );
}

/**
 * 선택지를 여러 개 고르는 시트다. pick은 지금 고르는 묶음이다.
 * { title, hint, options, selected, onToggle, onAdd, placeholder, single }
 * onAdd가 없으면 직접 입력을 막는다(다 골랐을 때).
 * single({ name, isOn, onToggle })은 직접 입력을 하나만 둘 수 있는 묶음(관계)에서 쓴다. onAdd는 그 이름을 바꾼다.
 */
export default function PickSheet({ isOpen, pick, onClose }) {
  const [isAdding, setIsAdding] = useState(false);
  const { single } = pick;
  const chips = buildChips(pick.options, pick.selected);
  const names = chips.map((chip) => chip.name);
  const count = pick.selected.length + (single?.name && single.isOn ? 1 : 0);

  const handleAdd = (name) => {
    pick.onAdd(name);
    setIsAdding(false);
  };

  return (
    <GlassSheet
      isOpen={isOpen}
      title={pick.title}
      onClose={onClose}
      onClosed={() => setIsAdding(false)}
      footer={
        <button type="button" className={styles.done} onClick={onClose}>
          {count > 0 ? `${count}개 골랐어요` : "닫기"}
        </button>
      }
    >
      <p className={styles.hint}>{pick.hint}</p>
      <div className={styles.chips}>
        {chips.map((chip) => (
          <Chip
            key={chip.key}
            name={chip.name}
            isSelected={pick.selected.includes(chip.name)}
            onClick={() => pick.onToggle(chip.name)}
          />
        ))}
        {single?.name && <Chip name={single.name} isSelected={single.isOn} onClick={single.onToggle} />}
        {!isAdding && pick.onAdd && (
          <button type="button" className={styles.addChip} onClick={() => setIsAdding(true)}>
            {single?.name ? "직접 입력 바꾸기" : "+ 직접 입력"}
          </button>
        )}
      </div>
      {isAdding && pick.onAdd && (
        <CustomField
          initialValue={single?.name ?? ""}
          otherNames={names}
          placeholder={pick.placeholder}
          onAdd={handleAdd}
        />
      )}
    </GlassSheet>
  );
}
