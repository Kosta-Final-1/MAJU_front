import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import MemoryDetailDialog from "../../components/memory/MemoryDetailDialog.jsx";
import MemoryList from "../../components/memory/MemoryList.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import Bubble from "../../components/persona/create/Bubble.jsx";
import CreateFooter from "../../components/persona/create/CreateFooter.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import useDeleteMemory from "../../hooks/memory/useDeleteMemory.js";
import usePersonaMemories from "../../hooks/memory/usePersonaMemories.js";
import usePersonaName from "../../hooks/persona/usePersonaName.js";
import { subjectParticle } from "../../utils/persona/koreanParticle.js";
import styles from "../../components/memory/MemoryDays.module.css";

const CURRENT_STEP = 4;

/**
 * 페르소나 만들기 4단계: 그 사람의 날(기억일) 목록. 기억일은 추가할 때마다 바로 저장되어서 "다음"은 저장 없이 넘어간다.
 * 카드를 누르면 그날의 이야기 팝업이 뜨고, 거기서 수정 화면으로 가거나 삭제한다.
 * isSettings면 페르소나 설정의 "그 사람의 날" 화면으로 쓴다. 기억일은 바로 저장되므로 아래에 추가 버튼 하나만 둔다.
 */
export default function PersonaDays({ isSettings = false }) {
  const navigate = useNavigate();
  const { state } = useLocation(); // 마이페이지에서 왔는지를 설정 홈에 그대로 돌려준다
  const { personaId } = useParams();
  // 페르소나는 제목에 넣을 이름을 알려고 불러온다. 이 화면에서는 페르소나를 고치지 않는다.
  const { name: loadedName, source } = usePersonaName(personaId, isSettings);
  const memoryState = usePersonaMemories(personaId);
  const stepUrl = (step) => `/personas/drafts/${personaId}/step/${step}`;
  const settingsUrl = `/personas/${personaId}/settings`;
  // 기억일 추가·수정 화면의 주소 앞부분이다.
  const daysUrl = isSettings ? `${settingsUrl}/days` : `${stepUrl(4)}/days`;
  const goTo = (url, isBack) => slideToPage(() => navigate(url, { replace: true, state }), isBack);
  const handleBack = () => goTo(isSettings ? settingsUrl : stepUrl(3), true);
  const handleAdd = () => goTo(`${daysUrl}/new`);
  const handleNext = (event) => {
    event.preventDefault();
    goTo(stepUrl(5));
  };
  const name = loadedName ?? "그 사람";
  const addLabel = `+ ${name}의 날 추가`;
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

  return (
    <CreateScreen
      title={isSettings ? `${name}의 날` : undefined}
      step={isSettings ? undefined : CURRENT_STEP}
      onBack={handleBack}
      onSubmit={isSettings ? undefined : handleNext}
      footer={
        !source.loadError &&
        (isSettings ? (
          <button type="button" className={styles.addButton} onClick={handleAdd}>
            {addLabel}
          </button>
        ) : (
          <CreateFooter onBack={handleBack} />
        ))
      }
      overlay={
        <>
          {openedMemory && (
            <MemoryDetailDialog
              summary={openedMemory}
              onClose={() => setOpenedMemory(null)}
              onDelete={handleAskDelete}
              onEdit={(memory) => goTo(`${daysUrl}/${memory.memoryId}/edit`)}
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
        </>
      }
    >
      <Bubble shape="day" />
      <div className={styles.copy}>
        <h1>{name}의 날을 남겨 주세요</h1>
        <p>
          생일이나 함께한 날을 {name}
          {subjectParticle(name)} 함께 챙겨줘요.
        </p>
      </div>
      {source.loadError ? (
        <div className={styles.notice}>
          <DraftLoadError draft={source} />
        </div>
      ) : (
        <>
          <MemoryList
            memoryState={memoryState}
            label="기억일"
            emptyText={`아직 ${name}의 날이 없어요`}
            onOpen={setOpenedMemory}
          />
          {!isSettings && (
            <button type="button" className={styles.addDashed} onClick={handleAdd}>
              {addLabel}
            </button>
          )}
        </>
      )}
    </CreateScreen>
  );
}
