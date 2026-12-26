import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import useGoBack from "../../hooks/common/useGoBack.js";
import { createMyMemory } from "../../api/memory/memoryApi.js";
import { slideToPage } from "../../components/common/pageSlide.js";
import MemoryForm from "../../components/memory/MemoryForm.jsx";
import PersonaTargetPicker from "../../components/memory/PersonaTargetPicker.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import useMemoryDetail from "../../hooks/memory/useMemoryDetail.js";
import useMemoryForm from "../../hooks/memory/useMemoryForm.js";
import useSaveMemory from "../../hooks/memory/useSaveMemory.js";
import { toMemoryForm } from "../../utils/memory/toMemoryForm.js";
import { toMemoryRequest } from "../../utils/memory/toMemoryRequest.js";
import styles from "../../components/memory/MemoryDays.module.css";

const LIST_PATH = "/my/days";

/**
 * 나의 날 등록·수정(M_DayAdd_c). 그 사람의 날과 같은 폼에 "챙겨줄 페르소나"가 더 있다.
 * 주소에 memoryId가 있으면 그 기억일을 불러와 채우고 고친다. 와이어프레임의 "이 기억일의 선톡 받기"는 범위에서 빼서 없다.
 */
export default function MyDayAdd() {
  const navigate = useNavigate();
  const { memoryId } = useParams();
  const formState = useMemoryForm();
  // 챙겨줄 페르소나 id 배열이다. 비어 있으면 모든 페르소나다.
  const [targetIds, setTargetIds] = useState([]);
  const memoryDetail = useMemoryDetail(memoryId, (data) => {
    formState.fillForm(toMemoryForm(data));
    setTargetIds([...(data.personaIds ?? [])].map(Number));
  });
  const isMemoryLoading = Boolean(memoryId) && !memoryDetail.memory;
  const goToList = () => slideToPage(() => navigate(LIST_PATH, { replace: true }), true);
  // 수정은 목록에서만 들어온다. 추가는 목록(fromList)이나 마이 홈에서 들어온다.
  const { state } = useLocation();
  const { goBack } = useGoBack(LIST_PATH);
  const leave = memoryId || state?.fromList ? goToList : () => slideToPage(goBack, true);
  const saveState = useSaveMemory(memoryId, createMyMemory, goToList);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.validate()) return;
    // personaId가 null이면 서버가 모든 페르소나로 저장한다.
    saveState.submit({
      ...toMemoryRequest(formState.form),
      personaId: targetIds.length > 0 ? targetIds : null,
    });
  };

  if (memoryDetail.loadError || isMemoryLoading) {
    return (
      <CreateScreen title="나의 날" onBack={leave}>
        <div className={styles.notice}>
          {memoryDetail.loadError ? (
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
      title="나의 날"
      guide={`나의 날을 ${memoryId ? "고쳐요" : "남겨요"}`}
      formState={formState}
      saveState={saveState}
      onSubmit={handleSubmit}
      onCancel={leave}
      extraFields={<PersonaTargetPicker selected={targetIds} onChange={setTargetIds} />}
    />
  );
}
