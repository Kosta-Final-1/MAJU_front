import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import MemoryCard from "../../components/memory/MemoryCard.jsx";
import MemoryDetailDialog from "../../components/memory/MemoryDetailDialog.jsx";
import SettingsHeader from "../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import useGoBack from "../../hooks/common/useGoBack.js";
import useDeleteMemory from "../../hooks/memory/useDeleteMemory.js";
import useMyMemories from "../../hooks/memory/useMyMemories.js";
import { subjectParticle } from "../../utils/persona/koreanParticle.js";
import styles from "../persona/PersonaBasicInfo.module.css";
import memoryStyles from "../../components/memory/Memory.module.css";
import settingsStyles from "../persona/settings/PersonaSettings.module.css";

const DAYS_PATH = "/my/days";

/** 제목이 있는 카드 묶음이다. 비어 있으면 그리지 않는다. */
function MemoryGroup({ title, memories, onOpen }) {
  if (memories.length === 0) return null;
  return (
    <section>
      <h2 className={memoryStyles.label}>{title}</h2>
      <ul className={memoryStyles.list}>
        {memories.map((memory) => (
          <MemoryCard key={memory.memoryId} memory={memory} onOpen={onOpen} />
        ))}
      </ul>
    </section>
  );
}

/** 목록 자리다. 불러오는 중·실패·비었을 때·두 묶음(기억일 / 오래 전·먼 훗날)을 나눠 그린다. */
function MyMemoryList({ memoryState, onOpen }) {
  const { memories, hasError, retry } = memoryState;
  if (hasError) {
    return (
      <StatusMessage message="나의 날을 불러오지 못했어요." isError actionLabel="다시 시도" onAction={retry} />
    );
  }
  if (!memories) return <StatusMessage message="나의 날을 불러오는 중이에요." />;
  if (memories.length === 0) {
    return (
      <div className={memoryStyles.empty}>
        <p className={memoryStyles.emptyTitle}>아직 나의 날이 없어요</p>
        <p className={memoryStyles.emptyText}>
          아래 &apos;+ 나의 날 추가&apos;를 눌러
          <br />내 생일이나 의미 있는 날을 남겨 보세요.
        </p>
      </div>
    );
  }
  return (
    <>
      <MemoryGroup title="기억일" memories={memories.filter((item) => item.exactDate)} onOpen={onOpen} />
      <MemoryGroup
        title="오래 전 / 먼 훗날"
        memories={memories.filter((item) => !item.exactDate)}
        onOpen={onOpen}
      />
    </>
  );
}

/**
 * 나의 날 목록(M_Set_Days). 카드를 누르면 그날의 이야기 팝업이 뜨고, 거기서 수정하거나 지운다(E10).
 * 기억일은 추가·수정할 때마다 바로 저장되어서 와이어프레임의 "변경사항 저장" 대신 추가 버튼만 둔다.
 */
export default function MyDays() {
  const navigate = useNavigate();
  const memoryState = useMyMemories();
  const [openedMemory, setOpenedMemory] = useState(null);
  const [deletingMemory, setDeletingMemory] = useState(null);
  const deleteState = useDeleteMemory(() => {
    setDeletingMemory(null);
    memoryState.retry();
  });
  // 나의 날 화면끼리는 바꿔 끼워서 방문 기록이 쌓이지 않게 한다.
  const { goBack } = useGoBack("/my/settings");
  const handleAskDelete = (memory) => {
    setOpenedMemory(null);
    deleteState.clearError();
    setDeletingMemory(memory);
  };

  return (
    <main className={styles.page}>
      <SettingsHeader title="나의 날" onBack={goBack} />
      <p className={memoryStyles.hint}>
        내 생일과 의미 있는 날이에요. 페르소나들이 함께 챙겨줘요.
        <br />
        카드를 누르면 그날의 이야기를 보고 수정할 수 있어요.
      </p>
      <MyMemoryList memoryState={memoryState} onOpen={setOpenedMemory} />
      <button
        type="button"
        className={`${memoryStyles.addButton} ${settingsStyles.pushDown}`}
        onClick={() => navigate(`${DAYS_PATH}/new`, { replace: true, state: { fromList: true } })}
      >
        + 나의 날 추가
      </button>
      {openedMemory && (
        <MemoryDetailDialog
          summary={openedMemory}
          onClose={() => setOpenedMemory(null)}
          onDelete={handleAskDelete}
          onEdit={(memory) => navigate(`${DAYS_PATH}/${memory.memoryId}/edit`, { replace: true })}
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
