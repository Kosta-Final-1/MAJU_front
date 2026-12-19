import { useId, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MemoryDatePicker from "../../components/memory/MemoryDatePicker.jsx";
import MemoryStoryCard from "../../components/memory/MemoryStoryCard.jsx";
import CategoryChipGroup from "../../components/persona/CategoryChipGroup.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import useMemoryDetail from "../../hooks/memory/useMemoryDetail.js";
import useMemoryForm from "../../hooks/memory/useMemoryForm.js";
import useSavePersonaMemory from "../../hooks/memory/useSavePersonaMemory.js";
import usePersonaName from "../../hooks/persona/usePersonaName.js";
import {
  MEMORY_CATEGORY_MAX,
  MEMORY_CATEGORY_NAMES,
  MEMORY_TITLE_MAX_LENGTH,
} from "../../utils/memory/memoryOptions.js";
import { toMemoryForm } from "../../utils/memory/toMemoryForm.js";
import { toMemoryRequest } from "../../utils/memory/toMemoryRequest.js";
import { countCharacters } from "../../utils/persona/countCharacters.js";
import styles from "./PersonaBasicInfo.module.css";
import memoryStyles from "../../components/memory/Memory.module.css";
import footerStyles from "../../components/persona/StepFooter.module.css";

// 칩 묶음은 key로 categoryId를 쓴다. 서버 목록이 아니라서 이름으로 key를 만든다.
const CATEGORY_OPTIONS = MEMORY_CATEGORY_NAMES.map((name) => ({ categoryId: `memory-${name}`, name }));

/**
 * 페르소나 만들기 4단계 안의 기억일 등록·수정 화면. 저장하면 바로 서버에 남고 목록으로 돌아간다.
 * 주소에 memoryId가 있으면(…/days/:memoryId/edit) 그 기억일을 불러와 폼을 채우고 수정한다.
 * isSettings면 페르소나 설정의 그 사람의 날 목록으로 돌아간다.
 */
export default function PersonaDayAdd({ isSettings = false }) {
  const navigate = useNavigate();
  const { personaId, memoryId } = useParams();
  const titleId = useId();
  const titleErrorId = useId();
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  // 페르소나는 이름을 보여주고, 없는 페르소나면 안내하려고 불러온다.
  const { name: draftName, source: draft } = usePersonaName(personaId, isSettings);
  const formState = useMemoryForm();
  // 수정할 때만 기억일을 불러온다. 새로 등록할 때는 memoryId가 없어서 아무것도 하지 않는다.
  const memoryDetail = useMemoryDetail(memoryId, (data) => formState.fillForm(toMemoryForm(data)));
  const isMemoryLoading = Boolean(memoryId) && !memoryDetail.memory;
  const { form, errors } = formState;
  const listUrl = isSettings
    ? `/personas/${personaId}/settings/days`
    : `/personas/drafts/${personaId}/step/4`;
  const goToList = () => navigate(listUrl, { replace: true });
  const saveState = useSavePersonaMemory(personaId, memoryId, goToList);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    saveState.submit(toMemoryRequest(form));
  };

  return (
    <main className={styles.page}>
      <header className={memoryStyles.topBar}>
        <button type="button" className={memoryStyles.backButton} aria-label="뒤로가기" onClick={goToList}>
          ‹
        </button>
        <h1 className={memoryStyles.topTitle}>날짜에 마음을 담아요</h1>
      </header>
      {draft.loadError ? (
        <DraftLoadError draft={draft} />
      ) : memoryDetail.loadError ? (
        <StatusMessage
          message={memoryDetail.loadError}
          isError
          actionLabel="다시 시도"
          onAction={memoryDetail.retry}
        />
      ) : !draftName || isMemoryLoading ? (
        <StatusMessage message="불러오는 중이에요." />
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <p className={memoryStyles.hint}>{draftName}의 날 › {memoryId ? "수정" : "등록"}</p>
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
          <div className={footerStyles.footer}>
            {saveState.submitError && (
              <p role="alert" className={footerStyles.error}>
                {saveState.submitError}
              </p>
            )}
            <div className={footerStyles.actions}>
              <button type="button" className={footerStyles.prevButton} onClick={goToList}>
                취소
              </button>
              <button type="submit" className={footerStyles.nextButton} disabled={saveState.isSubmitting}>
                {saveState.isSubmitting ? "저장 중…" : "기억일 저장"}
              </button>
            </div>
          </div>
        </form>
      )}
    </main>
  );
}
