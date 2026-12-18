import styles from "./BasicInfoCard.module.css";

/** 라벨·입력칸·에러 문구 한 벌이다. 에러가 있으면 입력칸과 문구를 이어서 화면 낭독기가 같이 읽게 한다. */
function TextField({ id, label, name, value, onChange, errorMessage }) {
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={styles.input}
        name={name}
        value={value}
        onChange={onChange}
        required
        aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? errorId : undefined}
      />
      {errorMessage && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}

/** 이름·호칭은 꼭 채울 기본 정보라 흰 카드 하나로 묶어서 칩 묶음과 구분한다. PersonaBasicInfo에서 쓴다. */
export default function BasicInfoCard({ form, errors, onChange }) {
  return (
    <div className={styles.card}>
      <TextField
        id="persona-name"
        label="내가 부르는 이름 *"
        name="name"
        value={form.name}
        onChange={onChange}
        errorMessage={errors.name}
      />
      <TextField
        id="persona-user-call-name"
        label="하루가 나를 부를 때 *"
        name="userCallName"
        value={form.userCallName}
        onChange={onChange}
        errorMessage={errors.userCallName}
      />
    </div>
  );
}
