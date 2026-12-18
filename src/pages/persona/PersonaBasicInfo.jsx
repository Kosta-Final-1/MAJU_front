import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CategoryChipGroup from "../../components/persona/CategoryChipGroup.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import useBasicInfoForm from "../../hooks/persona/useBasicInfoForm.js";
import useDraftPersona from "../../hooks/persona/useDraftPersona.js";
import usePersonaCategories from "../../hooks/persona/usePersonaCategories.js";
import useSaveBasicInfo from "../../hooks/persona/useSaveBasicInfo.js";
import { toBasicInfoForm } from "../../utils/persona/toBasicInfoForm.js";
import styles from "./PersonaBasicInfo.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 1;
const STEP_LABEL = "기본 정보";
// 한 번에 하나만 펼치려고 어느 묶음이 열렸는지 이름으로 구분한다.
const CHIP_GROUP = { RELATIONSHIP: "relationship", PERSONALITY: "personality" };

/** 페르소나 기본정보 화면: 이름·호칭·관계·성격을 입력한다. */
export default function PersonaBasicInfo() {
  const navigate = useNavigate();
  // /personas/new에는 없고, /personas/drafts/:personaId/step/1로 돌아왔을 때만 있다.
  const { personaId } = useParams();
  const { categories, hasError, retry } = usePersonaCategories();
  const {
    form,
    errors,
    handleChange,
    toggleRelationship,
    togglePersonality,
    addPersonality,
    fillForm,
    validate,
  } = useBasicInfoForm();
  const draft = useDraftPersona(personaId, (data) => fillForm(toBasicInfoForm(data)));
  const { isSubmitting, submitError, submit } = useSaveBasicInfo(personaId);
  const [openGroup, setOpenGroup] = useState(null);
  // 묶음 이름을 받아서 "열기/닫기 요청을 처리하는 함수"를 만든다.
  // 하나를 열면 openGroup이 그 이름으로 바뀌어서 다른 묶음은 저절로 닫힌다.
  const changeOpenGroup = (group) => (nextOpen) => {
    setOpenGroup(nextOpen ? group : null);
  };

  const handleBack = () => {
    navigate(-1);
  };
  const handleSubmit = (event) => {
    event.preventDefault();

    // 검사를 통과한 값만 저장한다. 틀린 칸이 있으면 에러를 보여주고 여기서 멈춘다.
    if (!validate()) return;
    submit(form);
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
        <span aria-hidden="true">📷</span>
        <span className={styles.photoLabel}>사진 등록</span>
      </button>
      {/* 초안을 불러오는 동안이나 실패했을 때는 빈 폼을 보여주지 않는다. 빈 폼으로 저장하면 초안을 빈 값으로 덮어쓰기 때문이다. */}
      {draft.loadError ? (
        <div className={styles.status}>
          <p role="alert">{draft.loadError}</p>
          <button type="button" className={styles.retryButton} onClick={draft.retry}>
            다시 시도
          </button>
        </div>
      ) : draft.isLoading ? (
        <p className={styles.status} role="status">
          저장한 내용을 불러오는 중이에요.
        </p>
      ) : (
        <form
          className={styles.form}
          onSubmit={handleSubmit}
          // 브라우저 기본 검사를 끄고 직접 검사한다. 공백만 넣은 값도 막기 위해서다.
          noValidate
        >
          <div className={styles.card}>
            <div className={styles.field}>
              <label htmlFor="persona-name">내가 부르는 이름 *</label>
              <input
                id="persona-name"
                className={styles.input}
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "persona-name-error" : undefined}
              />
              {errors.name && (
                <p id="persona-name-error" role="alert" className={styles.error}>
                  {errors.name}
                </p>
              )}
            </div>
            <div className={styles.field}>
              <label htmlFor="persona-user-call-name">하루가 나를 부를 때 *</label>
              <input
                id="persona-user-call-name"
                className={styles.input}
                name="userCallName"
                value={form.userCallName}
                onChange={handleChange}
                required
                aria-invalid={Boolean(errors.userCallName)}
                aria-describedby={errors.userCallName ? "persona-user-call-name-error" : undefined}
              />
              {errors.userCallName && (
                <p id="persona-user-call-name-error" role="alert" className={styles.error}>
                  {errors.userCallName}
                </p>
              )}
            </div>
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
                title="관계"
                isRequired
                options={categories.relationships}
                selected={form.relationships}
                onToggle={toggleRelationship}
                errorMessage={errors.relationships}
                isOpen={openGroup === CHIP_GROUP.RELATIONSHIP}
                onOpenChange={changeOpenGroup(CHIP_GROUP.RELATIONSHIP)}
              />
              <CategoryChipGroup
                title="성격"
                options={categories.personalities}
                selected={form.personalities}
                onToggle={togglePersonality}
                onAddCustom={addPersonality}
                customPlaceholder="예: 책임감 강한, 눈물 많은"
                isOpen={openGroup === CHIP_GROUP.PERSONALITY}
                onOpenChange={changeOpenGroup(CHIP_GROUP.PERSONALITY)}
              />
            </>
          )}
          {/* 실패 문구가 버튼 바로 위에 붙어 있도록 버튼 줄과 함께 묶어서 아래로 민다. */}
          <div className={styles.footer}>
            {submitError && (
              <p role="alert" className={styles.error}>
                {submitError}
              </p>
            )}
            <div className={styles.actions}>
              <button type="button" className={styles.prevButton} onClick={handleBack}>
                이전
              </button>
              {/* 저장하는 동안 다시 누르지 못하게 막고, 기다리는 중임을 글자로 알려준다. */}
              <button type="submit" className={styles.nextButton} disabled={isSubmitting}>
                {isSubmitting ? "저장 중…" : "다음"}
              </button>
            </div>
          </div>
        </form>
      )}
    </main>
  );
}
