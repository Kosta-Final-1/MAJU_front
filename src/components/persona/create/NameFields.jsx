import styles from "./NameFields.module.css";

/** 라벨·입력칸·에러 문구 한 벌이다. 에러는 라벨 오른쪽에 보이고, 화면 낭독기가 입력칸과 같이 읽게 잇는다. */
function TextField({ id, label, name, value, onChange, placeholder, errorMessage }) {
  const errorId = `${id}-error`;
  return (
    <div className={styles.field}>
      <div className={styles.label}>
        <label htmlFor={id}>{label}</label>
        {errorMessage && (
          <span id={errorId} role="alert" className={styles.error}>
            {errorMessage}
          </span>
        )}
      </div>
      <input
        id={id}
        className={styles.input}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? errorId : undefined}
      />
    </div>
  );
}

/** 이름·호칭은 꼭 채울 기본 정보라 유리 카드 하나로 묶어서 고르는 칸과 구분한다. */
export default function NameFields({ form, errors, onChange }) {
  return (
    <div className={styles.card}>
      <TextField
        id="persona-name"
        label="내가 부르는 이름 *"
        name="name"
        value={form.name}
        onChange={onChange}
        placeholder="예: 엄마, 하루"
        errorMessage={errors.name}
      />
      <TextField
        id="persona-user-call-name"
        label="나를 부를 때 *"
        name="userCallName"
        value={form.userCallName}
        onChange={onChange}
        placeholder="예: 우리 딸, 지우야"
        errorMessage={errors.userCallName}
      />
    </div>
  );
}
