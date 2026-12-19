import { useId, useState } from "react";
import { validateCustomChip } from "../../utils/persona/validateCustomChip.js";
import styles from "./CategoryChipGroup.module.css";

/**
 * 목록에 없는 칩 이름을 직접 적어 추가하는 입력칸이다. CategoryChipGroup에서 "+ 직접 입력"을 누르면 보인다.
 * 검사를 통과하면 onAdd로 이름을 넘기고, onClose로 입력칸을 닫는다.
 */
export default function CustomChipInput({ existingNames, placeholder, onAdd, onClose }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  // 한 화면에 묶음이 여러 개라 에러 문구 id가 겹치지 않게 만든다.
  const errorId = useId();

  const handleAdd = () => {
    const message = validateCustomChip(value, existingNames);
    if (message) {
      setError(message);
      return;
    }
    onAdd(value.trim());
    onClose();
  };

  const handleKeyDown = (event) => {
    // 이 입력칸은 기본정보 form 안에 있어서 Enter를 그냥 두면 "다음"을 누른 것처럼 제출된다.
    if (event.key === "Enter") {
      event.preventDefault();
      handleAdd();
    }
    if (event.key === "Escape") onClose();
  };

  return (
    <div className={styles.customField}>
      <div className={styles.customRow}>
        <input
          className={styles.customInput}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="직접 입력할 이름"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          // "+ 직접 입력"을 누른 바로 다음이라 곧바로 적을 수 있게 커서를 둔다.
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
    </div>
  );
}
