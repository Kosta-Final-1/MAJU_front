import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import MemoryDetailDialog from "../../components/memory/MemoryDetailDialog.jsx";
import MemoryList from "../../components/memory/MemoryList.jsx";
import Bubble from "../../components/persona/create/Bubble.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import useGoBack from "../../hooks/common/useGoBack.js";
import useDeleteMemory from "../../hooks/memory/useDeleteMemory.js";
import useMyMemories from "../../hooks/memory/useMyMemories.js";
import { subjectParticle } from "../../utils/persona/koreanParticle.js";
import styles from "../../components/memory/MemoryDays.module.css";

const DAYS_PATH = "/my/days";

// 정확한 날짜와 대략적인 날을 두 묶음으로 나눈다.
const groupByExact = (memories) => [
  { title: "기억일", memories: memories.filter((item) => item.exactDate) },
  { title: "오래 전 / 먼 훗날", memories: memories.filter((item) => !item.exactDate) },
];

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
  const { goBack } = useGoBack("/my/settings");
  // 나의 날 화면끼리는 바꿔 끼워서 방문 기록이 쌓이지 않게 한다.
  const goTo = (path, state) => slideToPage(() => navigate(`${DAYS_PATH}/${path}`, { replace: true, state }));
  const handleAskDelete = (memory) => {
    setOpenedMemory(null);
    deleteState.clearError();
    setDeletingMemory(memory);
  };

  return (
    <CreateScreen
      title="나의 날"
      onBack={() => slideToPage(goBack, true)}
      footer={
        <button type="button" className={styles.addButton} onClick={() => goTo("new", { fromList: true })}>
          + 나의 날 추가
        </button>
      }
      overlay={
        <>
          {openedMemory && (
            <MemoryDetailDialog
              summary={openedMemory}
              onClose={() => setOpenedMemory(null)}
              onDelete={handleAskDelete}
              onEdit={(memory) => goTo(`${memory.memoryId}/edit`)}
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
      <Bubble />
      <div className={styles.copy}>
        <h1>나의 날을 남겨 주세요</h1>
        <p>내 생일과 의미 있는 날을 페르소나들이 함께 챙겨줘요.</p>
      </div>
      <MemoryList
        memoryState={memoryState}
        label="나의 날"
        emptyText="아직 나의 날이 없어요"
        groupBy={groupByExact}
        onOpen={setOpenedMemory}
      />
    </CreateScreen>
  );
}
