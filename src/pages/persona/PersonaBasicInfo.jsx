import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CategoryChipGroup from "../../components/persona/CategoryChipGroup.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import usePersonaCategories from "../../hooks/persona/usePersonaCategories.js";
import { toggleSelection } from "../../utils/persona/toggleSelection.js";
import styles from "./PersonaBasicInfo.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 1;
const STEP_LABEL = "기본 정보";

/**페르소나 만들기 1단계 : 이름,호칭,관계,성격을 입력한다. */
export default function PersonaBasicInfo() {
  const navigate = useNavigate();
  const { categories, hasError, retry } = usePersonaCategories();
  // 고른 칩의 이름을 담는다. 백엔드가 ID가 아니라 이름을 콤마로 이어 저장해서 이름을 쓴다.
  const [relationships, setRelationships] = useState([]);
  const [personalities, setPersonalities] = useState([]);

  // 칩을 누르면 고른 목록에 넣거나 뺀다.
  const handleToggleRelationship = (name) => {
    setRelationships((prev) => toggleSelection(prev, name));
  };
  const handleTogglePersonality = (name) => {
    setPersonalities((prev) => toggleSelection(prev, name));
  };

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
      {/* 사진 업로드 API가 아직 없어서 자리만 둔다. */}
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
        {/* 실패를 먼저 본다. 실패해도 categories는 null이라 순서를 바꾸면 "불러오는 중"이 계속 보인다. */}
        {hasError ? (
          <div className={styles.status}>
            <p role="alert">선택지를 불러오지 못했어요.</p>
            <button type="button" className={styles.retryButton} onClick={retry}>
              다시 시도
            </button>
          </div>
        ) : !categories ? (
          <p className={styles.status} role="status">
            선택지를 불러오는 중이에요.
          </p>
        ) : (
          <>
            <CategoryChipGroup
              legend="관계 (복수 선택 가능)"
              options={categories.relationships}
              selected={relationships}
              onToggle={handleToggleRelationship}
            />
            <CategoryChipGroup
              legend="성격 (복수 선택 가능)"
              options={categories.personalities}
              selected={personalities}
              onToggle={handleTogglePersonality}
            />
          </>
        )}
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
