import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ExportGuide, ExpressionList, FileCard, PickStep } from "../../../components/persona/KakaoImportSteps.jsx";
import PersonaSummaryCard from "../../../components/persona/PersonaSummaryCard.jsx";
import { slideToPage } from "../../../components/common/pageSlide.js";
import screenStyles from "../../../components/common/settingsScreen.module.css";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import useKakaoImport from "../../../hooks/persona/useKakaoImport.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import useSavePersonaSettings from "../../../hooks/persona/useSavePersonaSettings.js";
import { CHIP_SEPARATOR } from "../../../utils/persona/toPersonaRequest.js";
import { joinSpeechStyle, splitSpeechStyle } from "../../../utils/persona/speechStyleText.js";
import styles from "../../../components/persona/KakaoImport.module.css";
import settingsStyles from "./PersonaSettings.module.css";

// 단계마다 바뀌는 제목과 설명이다.
const HEADINGS = {
  start: ["혹시, 그 사람과 나눈\n카톡 대화가 있나요?", "카톡 대화를 올리면 말투와 성격을 다시 찾아 더해 줘요."],
  pick: ["누구의 말투를 담을지\n골라 주세요.", "대화에 여러 사람이 있으면 고른 사람의 말만 살펴봐요."],
  analyzing: ["대화를 살펴보고 있어요.", "조금만 기다려 주세요. 길면 1분쯤 걸려요."],
  result: ["이렇게 찾았어요.", "대화에서 찾은 내용이에요. 반영하기 전에 확인해 주세요."],
};

/** 4단계: 찾은 성격·말투와 자주 쓰는 표현을 보여준다. */
function ResultStep({ persona, result, onBackToPick }) {
  const personalities = result.personalityKeywords ?? [];
  const speechStyles = result.speechStyleKeywords ?? [];
  const expressions = result.frequentExpressions ?? [];
  // 카드는 반영한 뒤의 모습을 보여주려고 찾은 성격으로 바꿔 끼운다.
  const preview = { ...persona, personalityDescription: personalities.join(CHIP_SEPARATOR) };
  return (
    <>
      <PersonaSummaryCard draft={preview} speechStyles={speechStyles}>
        {result.speechStyleSummary && <p className={styles.summary}>{result.speechStyleSummary}</p>}
      </PersonaSummaryCard>
      <ExpressionList name={persona.name} expressions={expressions} />
      <p className={styles.note}>
        반영하면 성격과 말투 설정이 이 내용으로 바뀌어요. 말투 메모는 그대로 남아요.
        <br />
        바뀐 뒤에도 설정에서 하나씩 고칠 수 있어요.
      </p>
      <button type="button" className={styles.linkButton} onClick={onBackToPick}>
        다른 사람으로 다시 고르기
      </button>
    </>
  );
}

/**
 * 페르소나 설정 › 카톡 대화 첨부(P_Set_Kakao). 파일 → 사람 고르기 → 분석 → 결과 확인 → 반영 순서다.
 * 와이어프레임의 "이 중에 나는 누구인가요?"는 분석 API가 말투를 담을 사람 한 명만 받아서 뺐다.
 */
export default function PersonaSettingsKakao() {
  const navigate = useNavigate();
  const { state } = useLocation(); // 마이페이지에서 왔는지를 설정 홈에 그대로 돌려준다
  const { personaId } = useParams();
  const detail = usePersonaDetail(personaId);
  const importState = useKakaoImport();
  const saveState = useSavePersonaSettings(personaId);
  const { step, jobId, result, error, isBusy } = importState;
  const goSettings = () => slideToPage(() => navigate(`/personas/${personaId}/settings`, { replace: true, state }), true);
  // 뒤로가기는 한 단계씩 돌아가고, 첫 단계에서만 설정 홈으로 간다.
  const handleBack = () => {
    if (step === "result") importState.backToPick();
    else if (step === "pick") importState.reset();
    else goSettings();
  };

  // 찾은 성격·말투로 바꿔 저장한다. 말투 메모는 사용자가 직접 쓴 것이라 그대로 둔다.
  // 분석 번호도 함께 보내서 채팅에서 말투 요약과 자주 쓰는 표현을 쓰게 한다.
  const handleApply = () => {
    const { memo } = splitSpeechStyle(detail.persona.speechStyle);
    saveState.submit({
      personalityDescription: (result.personalityKeywords ?? []).join(CHIP_SEPARATOR),
      speechStyle: joinSpeechStyle({ speechStyles: result.speechStyleKeywords ?? [], memo }),
      analysisJobId: jobId,
    });
  };

  const [title, description] = HEADINGS[step];
  const shownError = error || saveState.submitError;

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
          {step === "start" && (
            <>
              <FileCard isBusy={isBusy} onChoose={importState.chooseFile} />
              <ExportGuide />
            </>
          )}
          {step === "pick" && <PickStep importState={importState} />}
          {step === "analyzing" && <StatusMessage message="말투와 성격을 찾는 중이에요…" />}
          {step === "result" && (
            <ResultStep persona={detail.persona} result={result} onBackToPick={importState.backToPick} />
          )}
        </>
      )}
      {shownError && (
        <p role="alert" className={styles.error}>
          {shownError}
        </p>
      )}
      {step === "pick" && (
        <button
          type="button"
          className={settingsStyles.doneButton}
          onClick={importState.analyze}
          disabled={!importState.speakerName || isBusy}
        >
          {isBusy ? "올리는 중…" : "말투 찾기"}
        </button>
      )}
      {step === "result" && (
        <button
          type="button"
          className={settingsStyles.doneButton}
          onClick={handleApply}
          disabled={saveState.isSubmitting}
        >
          {saveState.isSubmitting ? "저장 중…" : "이대로 반영하기"}
        </button>
      )}
    </main>
  );
}
