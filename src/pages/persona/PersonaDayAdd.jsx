import { useLocation, useNavigate, useParams } from "react-router-dom";
import { createPersonaMemory } from "../../api/memory/memoryApi.js";
import { slideToPage } from "../../components/common/pageSlide.js";
import MemoryForm from "../../components/memory/MemoryForm.jsx";
import DraftLoadError from "../../components/persona/DraftLoadError.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import useMemoryDetail from "../../hooks/memory/useMemoryDetail.js";
import useMemoryForm from "../../hooks/memory/useMemoryForm.js";
import useSaveMemory from "../../hooks/memory/useSaveMemory.js";
import usePersonaName from "../../hooks/persona/usePersonaName.js";
import { toMemoryForm } from "../../utils/memory/toMemoryForm.js";
import { toMemoryRequest } from "../../utils/memory/toMemoryRequest.js";
import styles from "../../components/memory/MemoryDays.module.css";

const CURRENT_STEP = 4;

/**
 * 페르소나 만들기 4단계 안의 기억일 등록·수정 화면. 저장하면 바로 서버에 남고 목록으로 돌아간다.
 * 주소에 memoryId가 있으면(…/days/:memoryId/edit) 그 기억일을 불러와 폼을 채우고 수정한다.
 * isSettings면 페르소나 설정의 그 사람의 날 목록으로 돌아간다.
 */
export default function PersonaDayAdd({ isSettings = false }) {
  const navigate = useNavigate();
  const { state } = useLocation(); // 마이페이지에서 왔는지를 목록 화면에 그대로 돌려준다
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
  const goToList = () => slideToPage(() => navigate(listUrl, { replace: true, state }), true);
  const saveState = useSaveMemory(memoryId, (body) => createPersonaMemory(personaId, body), goToList);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    saveState.submit(toMemoryRequest(form));
  };

  const title = isSettings ? `${draftName ?? "그 사람"}의 날` : undefined;
  const step = isSettings ? undefined : CURRENT_STEP;

  if (draft.loadError || memoryDetail.loadError || !draftName || isMemoryLoading) {
    return (
      <CreateScreen title={title} step={step} onBack={goToList}>
        <div className={styles.notice}>
          {draft.loadError ? (
            <DraftLoadError draft={draft} />
          ) : memoryDetail.loadError ? (
            <StatusMessage
              message={memoryDetail.loadError}
              isError
              actionLabel="다시 시도"
              onAction={memoryDetail.retry}
            />
          ) : (
            <StatusMessage message="불러오는 중이에요." />
          )}
        </div>
      </CreateScreen>
    );
  }
  return (
    <MemoryForm
      title={title}
      step={step}
      bubbleShape="day"
      guide={`${draftName}의 날을 ${memoryId ? "고쳐요" : "남겨요"}`}
      formState={formState}
      saveState={saveState}
      onSubmit={handleSubmit}
      onCancel={goToList}
    />
  );
}
