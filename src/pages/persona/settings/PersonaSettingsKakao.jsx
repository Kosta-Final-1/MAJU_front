import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ExportGuide, FileCard, PickStep } from "../../../components/persona/KakaoImportSteps.jsx";
import FindingDots from "../../../components/persona/FindingDots.jsx";
import { slideToPage } from "../../../components/common/pageSlide.js";
import screenStyles from "../../../components/common/settingsScreen.module.css";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import useKakaoImport from "../../../hooks/persona/useKakaoImport.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import useToneSearch from "../../../hooks/persona/useToneSearch.js";
import { TONE_STATUS } from "../../../utils/persona/toneSearch.js";
import styles from "../../../components/persona/KakaoImport.module.css";
import settingsStyles from "./PersonaSettings.module.css";

// 단계마다 바뀌는 제목과 설명이다.
const HEADINGS = {
  start: ["혹시, 그 사람과 나눈\n카톡 대화가 있나요?", "카톡 대화를 올리면 말투와 성격을 다시 찾아 더해 줘요."],
  pick: ["누구의 말투를 담을지\n골라 주세요.", "대화에 여러 사람이 있으면 고른 사람의 말만 살펴봐요."],
};

/**
 * 페르소나 설정 › 카톡 대화 첨부(P_Set_Kakao). 파일 → 사람 고르기 → 찾기 시작 순서다.
 * 다 찾으면 팝업으로 알리고, 적용하면 기본 정보 화면의 칸을 채운다. 저장은 그 화면에서 한다.
 * 와이어프레임의 "이 중에 나는 누구인가요?"는 분석 API가 말투를 담을 사람 한 명만 받아서 뺐다.
 */
export default function PersonaSettingsKakao() {
  const navigate = useNavigate();
  const { state } = useLocation(); // 마이페이지에서 왔는지를 설정 홈에 그대로 돌려준다
  const { personaId } = useParams();
  const detail = usePersonaDetail(personaId);
  const importState = useKakaoImport({ personaId, isSettings: true });
  const { step, error, isBusy } = importState;
  const search = useToneSearch();
  // 한 번에 하나만 찾을 수 있어서, 찾는 중이면 파일을 고르는 대신 찾고 있다고 알린다.
  const isFinding = search?.status === TONE_STATUS.RUNNING;
  const view = isFinding ? "finding" : step === "pick" ? "pick" : "start";
  const goSettings = () => slideToPage(() => navigate(`/personas/${personaId}/settings`, { replace: true, state }), true);
  // 뒤로가기는 한 단계씩 돌아가고, 첫 단계에서만 설정 홈으로 간다.
  const handleBack = () => {
    if (view === "pick") importState.reset();
    else goSettings();
  };

  const [title, description] = isFinding
    ? [`${search.speakerName}의 말투를\n찾고 있어요.`, "몇 분 걸릴 수 있어요. 다 찾으면 알려 드려요."]
    : HEADINGS[view];

  return (
    <main className={screenStyles.screen}>
      <SettingsHeader title="카톡 대화 첨부" onBack={handleBack} />
      <div>
        <h2 className={styles.heading}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>
      {detail.loadError ? (
        <StatusMessage message={detail.loadError} isError actionLabel="다시 시도" onAction={detail.retry} />
      ) : !detail.persona ? (
        <StatusMessage message="불러오는 중이에요." />
      ) : (
        <>
          {view === "start" && (
            <>
              <FileCard isBusy={isBusy} onChoose={importState.chooseFile} />
              <ExportGuide />
            </>
          )}
          {view === "pick" && <PickStep importState={importState} />}
          {view === "finding" && <FindingDots>대화를 살펴보는 중</FindingDots>}
        </>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {view === "pick" && (
        <button
          type="button"
          className={settingsStyles.doneButton}
          onClick={importState.analyze}
          disabled={!importState.speakerName || isBusy}
        >
          {isBusy ? "올리는 중…" : "말투 찾기"}
        </button>
      )}
      {view === "finding" && (
        <button type="button" className={settingsStyles.doneButton} onClick={goSettings}>
          설정으로 돌아가기
        </button>
      )}
    </main>
  );
}
