import { useId, useState } from "react";
import Bubble from "../persona/create/Bubble.jsx";
import CreateFooter from "../persona/create/CreateFooter.jsx";
import CreateScreen from "../persona/create/CreateScreen.jsx";
import PickRow from "../persona/create/PickRow.jsx";
import PickSheet from "../persona/create/PickSheet.jsx";
import MemoryDatePicker from "./MemoryDatePicker.jsx";
import MemoryStoryCard from "./MemoryStoryCard.jsx";
import {
  MEMORY_CATEGORY_MAX,
  MEMORY_CATEGORY_NAMES,
  MEMORY_TITLE_MAX_LENGTH,
} from "../../utils/memory/memoryOptions.js";
import { countCharacters } from "../../utils/persona/countCharacters.js";
import styles from "./MemoryDays.module.css";

// 칩 묶음은 key로 categoryId를 쓴다. 서버 목록이 아니라서 이름으로 key를 만든다.
const CATEGORY_OPTIONS = MEMORY_CATEGORY_NAMES.map((name) => ({ categoryId: `memory-${name}`, name }));

/**
 * 기억일 등록·수정 화면이다. 이름 → 날짜 → 어떤 날 → (extraFields) → 그날의 이야기 순서다.
 * 그 사람의 날과 나의 날 화면이 함께 쓴다. title·step은 화면 틀(CreateScreen)에, guide는 큰 제목 아래에 들어간다. bubbleShape는 말풍선 모습이다(Bubble).
 */
export default function MemoryForm({ title, step, guide, bubbleShape, formState, saveState, onSubmit, onCancel, extraFields }) {
  const titleId = useId();
  const titleErrorId = useId();
  const [isPickOpen, setIsPickOpen] = useState(false);
  const { form, errors } = formState;

  return (
    <CreateScreen
      title={title}
      step={step}
      onBack={onCancel}
      onSubmit={onSubmit}
      isSheetOpen={isPickOpen}
      footer={
        <CreateFooter
          submitError={saveState.submitError}
          isSubmitting={saveState.isSubmitting}
          onBack={onCancel}
          backLabel="취소"
          nextLabel="기억일 저장"
        />
      }
      overlay={
        <PickSheet
          isOpen={isPickOpen}
          onClose={() => setIsPickOpen(false)}
          pick={{
            title: "어떤 날인가요?",
            hint: `${MEMORY_CATEGORY_MAX}개까지 고를 수 있어요 · 지금 ${form.categories.length}개`,
            placeholder: "예: 첫 출근",
            options: CATEGORY_OPTIONS,
            selected: form.categories,
            onToggle: formState.toggleCategory,
            // 3개를 다 골랐으면 직접 입력도 막는다.
            onAdd: formState.isCategoryFull ? undefined : formState.addCategory,
          }}
        />
      }
    >
      <Bubble shape={bubbleShape} />
      <div className={styles.copy}>
        <h1>날짜에 마음을 담아요</h1>
        <p>{guide}</p>
      </div>
      <div className={`${styles.section} ${styles.panel}`}>
        <div className={styles.fieldHead}>
          <label htmlFor={titleId}>기억일 이름 *</label>
          {errors.title && (
            <span id={titleErrorId} role="alert">
              {errors.title}
            </span>
          )}
        </div>
        <div className={styles.titleBox}>
          <input
            id={titleId}
            name="title"
            className={styles.titleInput}
            value={form.title}
            onChange={formState.handleChange}
            placeholder="예: 처음 만난 날, 생일"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? titleErrorId : undefined}
          />
          <span className={styles.titleCount}>
            {countCharacters(form.title.trim())} / {MEMORY_TITLE_MAX_LENGTH}
          </span>
        </div>
      </div>
      <MemoryDatePicker date={form.date} onChange={formState.changeDate} />
      <PickRow title="어떤 날인가요?" names={form.categories} onOpen={() => setIsPickOpen(true)} />
      {extraFields}
      <MemoryStoryCard form={form} errorMessage={errors.content} onChange={formState.handleChange} />
    </CreateScreen>
  );
}
