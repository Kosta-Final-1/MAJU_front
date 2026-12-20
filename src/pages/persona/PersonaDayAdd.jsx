import { useNavigate, useParams } from "react-router-dom";
import { createPersonaMemory } from "../../api/memory/memoryApi.js";
import MemoryForm from "../../components/memory/MemoryForm.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import useMemoryDetail from "../../hooks/memory/useMemoryDetail.js";
import useMemoryForm from "../../hooks/memory/useMemoryForm.js";
import useSaveMemory from "../../hooks/memory/useSaveMemory.js";
import usePersonaName from "../../hooks/persona/usePersonaName.js";
import { toMemoryForm } from "../../utils/memory/toMemoryForm.js";
import { toMemoryRequest } from "../../utils/memory/toMemoryRequest.js";
import styles from "./PersonaBasicInfo.module.css";
import memoryStyles from "../../components/memory/Memory.module.css";

/**
 * 페르소나 만들기 4단계 안의 기억일 등록·수정 화면. 저장하면 바로 서버에 남고 목록으로 돌아간다.
 * 주소에 memoryId가 있으면(…/days/:memoryId/edit) 그 기억일을 불러와 폼을 채우고 수정한다.
 * isSettings면 페르소나 설정의 그 사람의 날 목록으로 돌아간다.
 */
export default function PersonaDayAdd({ isSettings = false }) {
  const navigate = useNavigate();
  const { personaId, memoryId } = useParams();
  // 페르소나는 이름을 보여주고, 없는 페르소나면 안내하려고 불러온다.
  const { name: draftName, source: draft } = usePersonaName(personaId, isSettings);
  const formState = useMemoryForm();
  // 수정할 때만 기억일을 불러온다. 새로 등록할 때는 memoryId가 없어서 아무것도 하지 않는다.
  const memoryDetail = useMemoryDetail(memoryId, (data) => formState.fillForm(toMemoryForm(data)));
  const isMemoryLoading = Boolean(memoryId) && !memoryDetail.memory;
  const { form } = formState;
  const listUrl = isSettings
    ? `/personas/${personaId}/settings/days`
    : `/personas/drafts/${personaId}/step/4`;
  const goToList = () => navigate(listUrl, { replace: true });
  const saveState = useSaveMemory(memoryId, (body) => createPersonaMemory(personaId, body), goToList);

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
        <MemoryForm formState={formState} saveState={saveState} onSubmit={handleSubmit} onCancel={goToList}>
          <p className={memoryStyles.hint}>{draftName}의 날 › {memoryId ? "수정" : "등록"}</p>
        </MemoryForm>
      )}
    </main>
  );
}
