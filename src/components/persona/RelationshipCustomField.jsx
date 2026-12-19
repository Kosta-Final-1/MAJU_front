import { useId } from "react";
import styles from "./CategoryChipGroup.module.css";

/**
 * 관계 "+ 직접 입력"을 켰을 때 칩 아래에 열리는 "관계 이름" 입력칸이다. PersonaBasicInfo가 관계 묶음 안에 넣는다.
 * 성격과 달리 칩으로 바꾸지 않고, 적은 글자를 폼의 customRelationship에 그대로 둔다.
 */
export default function RelationshipCustomField({ value, onChange, errorMessage }) {
  // 라벨·안내·에러 문구를 입력칸과 이어 주려고 id를 만든다.
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  return (
    <div className={styles.customField}>
      <label htmlFor={inputId} className={styles.customLabel}>
        관계 이름 *
      </label>
      <input
        id={inputId}
        className={styles.customInput}
        // 폼의 handleChange가 name 속성으로 어느 칸인지 구분한다.
        name="customRelationship"
        value={value}
        onChange={onChange}
        placeholder="예: 선생님, 직장 동료, 은사님"
        aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? `${hintId} ${errorId}` : hintId}
        // "+ 직접 입력"을 누른 바로 다음이라 곧바로 적을 수 있게 커서를 둔다.
        autoFocus
      />
      <p id={hintId} className={styles.customHint}>
        목록에 없는 관계는 직접 적어 주세요
      </p>
      {errorMessage && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
