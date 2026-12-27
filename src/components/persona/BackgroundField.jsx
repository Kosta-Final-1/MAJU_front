import { useId } from "react";
import { countCharacters } from "../../utils/persona/countCharacters.js";
import { topicParticle } from "../../utils/persona/koreanParticle.js";
import { BACKGROUND_MAX_LENGTH } from "../../utils/persona/validateMoreInfo.js";
import styles from "./MoreInfo.module.css";

// 무엇을 적을지 떠올리게 돕는 예시 태그다. 누르는 버튼이 아니라 보기만 한다.
const WRITING_IDEAS = [
  "처음 만난 계기",
  "자주 하던 말",
  "좋아하던 것",
  "습관·버릇",
  "함께한 일",
  "나에게 어떤 사람이었는지",
  "같이 했던 추억",
];

/** "어떤 사람인가요?" 글 입력칸이다. 적은 글은 초안의 backgroundRules로 저장된다. */
export default function BackgroundField({ name, value, errorMessage, onChange }) {
  const fieldId = useId();
  const errorId = useId();

  return (
    <div className={styles.field}>
      <label htmlFor={fieldId} className={styles.label}>
        {name}
        {topicParticle(name)} 어떤 사람인가요? (선택)
      </label>
      <p className={styles.ideasTitle}>이런 걸 적어 보세요</p>
      <ul className={styles.ideas}>
        {WRITING_IDEAS.map((idea) => (
          <li key={idea} className={styles.idea}>
            {idea}
          </li>
        ))}
      </ul>
      {errorMessage && (
        <p id={errorId} role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
      <div className={styles.well}>
        <textarea
          id={fieldId}
          className={styles.textarea}
          rows={4}
          value={value}
          onChange={onChange}
          placeholder={
            '예: 우리는 대학 동아리에서 처음 만났어. 아침마다 아이스 아메리카노를 마시고, 내가 힘들 때마다 "괜찮아, 천천히 해"라고 말해줬어.'
          }
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? errorId : undefined}
        />
        <p className={styles.count}>
          {countCharacters(value.trim())} / {BACKGROUND_MAX_LENGTH}
        </p>
      </div>
    </div>
  );
}
