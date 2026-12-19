import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import MemoryCard from "../../components/memory/MemoryCard.jsx";
import MemoryDetailDialog from "../../components/memory/MemoryDetailDialog.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import PersonaStepHeader from "../../components/persona/PersonaStepHeader.jsx";
import SettingsHeader from "../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import StepFooter from "../../components/persona/StepFooter.jsx";
import useDeleteMemory from "../../hooks/memory/useDeleteMemory.js";
import usePersonaMemories from "../../hooks/memory/usePersonaMemories.js";
import usePersonaName from "../../hooks/persona/usePersonaName.js";
import { subjectParticle } from "../../utils/persona/koreanParticle.js";
import styles from "./PersonaBasicInfo.module.css";
import memoryStyles from "../../components/memory/Memory.module.css";

const TOTAL_STEPS = 5;
const CURRENT_STEP = 4;

/** 기억일 목록 자리다. 불러오는 중·실패·비었을 때·목록을 나눠 그린다. */
function MemoryList({ memoryState, name, onOpen }) {
  const { memories, hasError, retry } = memoryState;
  if (hasError) {
    return (
      <StatusMessage message="기억일을 불러오지 못했어요." isError actionLabel="다시 시도" onAction={retry} />
    );
  }
  if (!memories) return <StatusMessage message="기억일을 불러오는 중이에요." />;
  if (memories.length === 0) {
    return (
      <div className={memoryStyles.empty}>
        <p className={memoryStyles.emptyTitle}>아직 {name}의 날이 없어요</p>
        <p className={memoryStyles.emptyText}>
          아래 &apos;+ {name}의 날 추가&apos;를 눌러
          <br />
          {name}의 생일이나 함께한 날을 남겨 보세요.
        </p>
      </div>
    );
  }
  return (
    <ul className={memoryStyles.list}>
      {memories.map((memory) => (
        <MemoryCard key={memory.memoryId} memory={memory} onOpen={onOpen} />
      ))}
    </ul>
  );
}

/**
 * 페르소나 만들기 4단계: 그 사람의 날(기억일) 목록. 기억일은 추가할 때마다 바로 저장되어서 "다음"은 저장 없이 넘어간다.
 * 카드를 누르면 그날의 이야기 팝업이 뜨고, 거기서 수정 화면으로 가거나 삭제한다.
 * isSettings면 페르소나 설정의 "그 사람의 날" 화면으로 쓴다. 기억일은 바로 저장되므로 아래에 "완료" 버튼 하나만 둔다.
 */
export default function PersonaDays({ isSettings = false }) {
  const navigate = useNavigate();
  const { personaId } = useParams();
  // 페르소나는 제목에 넣을 이름을 알려고 불러온다. 이 화면에서는 페르소나를 고치지 않는다.
  const { name: loadedName, source } = usePersonaName(personaId, isSettings);
  const memoryState = usePersonaMemories(personaId);
  const stepUrl = (step) => `/personas/drafts/${personaId}/step/${step}`;
  const settingsUrl = `/personas/${personaId}/settings`;
  // 기억일 추가·수정 화면의 주소 앞부분이다.
  const daysUrl = isSettings ? `${settingsUrl}/days` : `${stepUrl(4)}/days`;
  const handleBack = () => navigate(isSettings ? settingsUrl : stepUrl(3), { replace: true });
  const handleNext = (event) => {
    event.preventDefault();
    navigate(isSettings ? settingsUrl : stepUrl(5), { replace: true });
  };
  const name = loadedName ?? "그 사람";
  // 이야기를 펼친 기억일과, 지울지 묻는 중인 기억일이다. 둘 다 목록 카드 값(summary)을 담는다.
  const [openedMemory, setOpenedMemory] = useState(null);
  const [deletingMemory, setDeletingMemory] = useState(null);
  const deleteState = useDeleteMemory(() => {
    setDeletingMemory(null);
    memoryState.retry();
  });
  const handleAskDelete = (memory) => {
    setOpenedMemory(null);
    deleteState.clearError();
    setDeletingMemory(memory);
  };
  const handleEdit = (memory) => navigate(`${daysUrl}/${memory.memoryId}/edit`, { replace: true });

  return (
    <main className={styles.page}>
      {isSettings ? (
        <SettingsHeader title={`${name}의 날`} onBack={handleBack} />
      ) : (
        <>
          <PersonaStepHeader
            currentStep={CURRENT_STEP}
            totalSteps={TOTAL_STEPS}
            stepLabel={`${name}의 날`}
            onBack={handleBack}
          />
          <h2 className={styles.heading}>{name}의 날을 남겨 주세요.</h2>
        </>
      )}
      <p className={memoryStyles.hint}>
        {name}의 생일이나 함께한 날이에요. 대화할 때 {name}
        {subjectParticle(name)} 함께 챙겨줘요.
      </p>
      {source.loadError ? (
        <DraftLoadError draft={source} />
      ) : (
        <form className={styles.form} onSubmit={handleNext}>
          <MemoryList memoryState={memoryState} name={name} onOpen={setOpenedMemory} />
          <button
            type="button"
            className={memoryStyles.addButton}
            onClick={() => navigate(`${daysUrl}/new`, { replace: true })}
          >
            + {name}의 날 추가
          </button>
          {isSettings ? (
            <StepFooter submitError="" isSubmitting={false} onBack={handleBack} backLabel="닫기" nextLabel="완료" />
          ) : (
            <StepFooter submitError="" isSubmitting={false} onBack={handleBack} />
          )}
        </form>
      )}
      {openedMemory && (
        <MemoryDetailDialog
          summary={openedMemory}
          onClose={() => setOpenedMemory(null)}
          onDelete={handleAskDelete}
          onEdit={handleEdit}
        />
      )}
      {deletingMemory && (
        <ConfirmDialog
          title="기억일을 삭제할까요?"
          message={`"${deletingMemory.title}"${subjectParticle(deletingMemory.title)} 지워지고, 되돌릴 수 없어요.`}
          confirmLabel="삭제 확인"
          isDanger
          isBusy={deleteState.isDeleting}
          error={deleteState.deleteError}
          onCancel={() => setDeletingMemory(null)}
          onConfirm={() => deleteState.remove(deletingMemory.memoryId)}
        />
      )}
    </main>
  );
}
