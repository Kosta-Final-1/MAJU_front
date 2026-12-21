import { useId, useState } from "react";
import CategoryChipGroup from "../persona/CategoryChipGroup.jsx";
import MemoryDatePicker from "./MemoryDatePicker.jsx";
import MemoryStoryCard from "./MemoryStoryCard.jsx";
import {
  MEMORY_CATEGORY_MAX,
  MEMORY_CATEGORY_NAMES,
  MEMORY_TITLE_MAX_LENGTH,
} from "../../utils/memory/memoryOptions.js";
import { countCharacters } from "../../utils/persona/countCharacters.js";
import styles from "../../pages/persona/PersonaBasicInfo.module.css";
import memoryStyles from "./Memory.module.css";
import footerStyles from "../persona/StepFooter.module.css";

// 칩 묶음은 key로 categoryId를 쓴다. 서버 목록이 아니라서 이름으로 key를 만든다.
const CATEGORY_OPTIONS = MEMORY_CATEGORY_NAMES.map((name) => ({ categoryId: `memory-${name}`, name }));

/**
 * 기억일 등록·수정 폼이다. 이름 → 날짜 → 어떤 날 → 그날의 이야기 → (extraFields) → 취소/저장 순서다.
 * 그 사람의 날과 나의 날 화면이 함께 쓴다. children은 폼 맨 위(경로 안내 등), extraFields는 저장 버튼 위에 들어간다.
 */
export default function MemoryForm({ formState, saveState, onSubmit, onCancel, children, extraFields }) {
  const titleId = useId();
  const titleErrorId = useId();
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const { form, errors } = formState;

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {children}
      <div className={memoryStyles.titleField}>
        <label htmlFor={titleId} className={memoryStyles.label}>
          기억일 이름 *
        </label>
        <div className={memoryStyles.titleBox}>
          <input
            id={titleId}
            name="title"
            className={memoryStyles.titleInput}
            value={form.title}
            onChange={formState.handleChange}
            placeholder="예: 처음 만난 날, 생일"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? titleErrorId : undefined}
          />
          <span className={memoryStyles.titleCount}>
            {countCharacters(form.title.trim())} / {MEMORY_TITLE_MAX_LENGTH}
          </span>
        </div>
        {errors.title && (
          <p id={titleErrorId} role="alert" className={memoryStyles.error}>
            {errors.title}
          </p>
        )}
      </div>
      <MemoryDatePicker date={form.date} onChange={formState.changeDate} />
      <div>
        <CategoryChipGroup
          title="어떤 날인가요?"
          options={CATEGORY_OPTIONS}
          selected={form.categories}
          onToggle={formState.toggleCategory}
          // 3개를 다 골랐으면 직접 입력도 막는다.
          onAddCustom={formState.isCategoryFull ? undefined : formState.addCategory}
          customPlaceholder="예: 첫 출근"
          isOpen={isCategoryOpen}
          onOpenChange={setIsCategoryOpen}
        />
        <p className={memoryStyles.hint}>
          {MEMORY_CATEGORY_MAX}개까지 고를 수 있어요 · 지금 {form.categories.length}개
        </p>
      </div>
      <MemoryStoryCard
        form={form}
        errorMessage={errors.content}
        onChange={formState.handleChange}
      />
      {extraFields}
      <div className={footerStyles.footer}>
        {saveState.submitError && (
          <p role="alert" className={footerStyles.error}>
            {saveState.submitError}
          </p>
        )}
        <div className={footerStyles.actions}>
          <button type="button" className={footerStyles.prevButton} onClick={onCancel}>
            취소
          </button>
          <button type="submit" className={footerStyles.nextButton} disabled={saveState.isSubmitting}>
            {saveState.isSubmitting ? "저장 중…" : "기억일 저장"}
          </button>
        </div>
      </div>
    </form>
  );
}
