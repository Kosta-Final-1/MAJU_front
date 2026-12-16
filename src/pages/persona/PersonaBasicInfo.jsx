import { useNavigate } from "react-router-dom";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import styles from "./PersonaBasicInfo.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 1;
const STEP_LABEL = "기본 정보";

/**페르소나 만들기 1단계 : 이름,호칭,관계,성격을 입력한다. */
export default function PersonaBasicInfo() {
  const navigate = useNavigate();
  const handleBack = () => {
    navigate(-1);
  };
  const handleSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <main className={styles.page}>
      <PersonaStepHeader
        currentStep={CURRENT_STEP}
        totalSteps={TOTAL_STEPS}
        stepLabel={STEP_LABEL}
        onBack={handleBack}
      />
      <h2 className={styles.heading}>누구와 마주하고 싶나요?</h2>
      <button type="button" className={styles.photo} disabled aria-label="사진 등록(준비중)">
        📷
      </button>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="persona-name">내가 부르는 이름 *</label>
          <input id="persona-name" className={styles.input} name="name" required />
        </div>
        <div className={styles.field}>
          <label htmlFor="persona-user-call-name">하루가 나를 부를 때 *</label>
          <input
            id="persona-user-call-name"
            className={styles.input}
            name="userCallName"
            required
          />
        </div>
        <fieldset className={styles.fieldset}>
          <legend>관계 (복수 선택 가능)</legend>
        </fieldset>
        <fieldset className={styles.fieldset}>
          <legend>성격 (복수 선택 가능)</legend>
        </fieldset>
        <div className={styles.actions}>
          <button type="button" className={styles.prevButton} onClick={handleBack}>
            이전
          </button>
          <button type="submit" className={styles.nextButton}>
            다음
          </button>
        </div>
      </form>
    </main>
  );
}
