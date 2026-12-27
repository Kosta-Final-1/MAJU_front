import { useLocation, useNavigate, useParams } from "react-router-dom";
import PersonaProfileBody from "../../../components/persona/PersonaProfileBody.jsx";
import { slideToPage } from "../../../components/common/pageSlide.js";
import screenStyles from "../../../components/common/settingsScreen.module.css";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import usePersonaMemories from "../../../hooks/memory/usePersonaMemories.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import styles from "../PersonaBasicInfo.module.css";
import settingsStyles from "./PersonaSettings.module.css";

/** 페르소나 설정 › 페르소나 미리보기(P_Set_Preview). 만들기 5단계와 같은 본문을 보여주고 저장하지 않는다. */
export default function PersonaSettingsPreview() {
  const navigate = useNavigate();
  const { state } = useLocation(); // 마이페이지에서 왔는지를 설정 홈에 그대로 돌려준다
  const { personaId } = useParams();
  const { persona, loadError, retry } = usePersonaDetail(personaId);
  const memoryState = usePersonaMemories(personaId);
  const goBack = () => slideToPage(() => navigate(`/personas/${personaId}/settings`, { replace: true, state }), true);

  return (
    <main className={screenStyles.screen}>
      <SettingsHeader title="페르소나 미리보기" onBack={goBack} />
      <h2 className={styles.heading}>설정을 한눈에 봐요.</h2>
      {loadError ? (
        <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
      ) : !persona ? (
        <StatusMessage message="저장한 내용을 불러오는 중이에요." />
      ) : (
        <PersonaProfileBody draft={persona} memoryState={memoryState} />
      )}
      <div className={settingsStyles.done}>
        <button type="button" className={settingsStyles.doneButton} onClick={goBack}>
          닫기
        </button>
      </div>
    </main>
  );
}
