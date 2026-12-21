import { useNavigate } from "react-router-dom";
import { ExportGuide, ExpressionList, FileCard, PickStep } from "../../components/persona/KakaoImportSteps.jsx";
import PersonaSummaryCard from "../../components/persona/PersonaSummaryCard.jsx";
import SettingsHeader from "../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import useGoBack from "../../hooks/common/useGoBack.js";
import useKakaoImport from "../../hooks/persona/useKakaoImport.js";
import { CHIP_SEPARATOR } from "../../utils/persona/toPersonaRequest.js";
import styles from "../../components/persona/KakaoImport.module.css";
import pageStyles from "./PersonaBasicInfo.module.css";
import settingsStyles from "./settings/PersonaSettings.module.css";

const HOME_PATH = "/maju";
const NEW_PERSONA_PATH = "/personas/new";

// 단계마다 바뀌는 제목과 설명이다.
const HEADINGS = {
  start: ["혹시,\n그 사람과 나눈 카톡 대화가 있나요?", "주고받은 카톡 대화가 있으면 더 닮게 만들 수 있어요."],
  pick: ["누구의 말투를 담을지\n골라 주세요.", "대화에 여러 사람이 있으면 고른 사람의 말만 살펴봐요."],
  analyzing: ["대화를 살펴보고 있어요.", "조금만 기다려 주세요. 길면 1분쯤 걸려요."],
  result: ["이렇게 찾았어요.", "대화에서 찾은 내용이에요. 다음 화면에서 고칠 수 있어요."],
};

/** "아니요, 없어요" 카드. 카톡 없이 1단계부터 직접 만든다. */
function ManualCard({ onClick }) {
  return (
    <button type="button" className={styles.manualCard} onClick={onClick}>
      <span className={styles.manualIcon} aria-hidden="true">
        ✎
      </span>
      <span className={styles.fileText}>
        <b>아니요, 없어요</b>
        <span>괜찮아요! 저희랑 하나씩 같이 만들어 봐요</span>
      </span>
    </button>
  );
}

/** 찾은 성격·말투와 자주 쓰는 표현을 보여준다. 이름은 고른 사람의 카톡 이름이다. */
function ResultStep({ name, result, onBackToPick }) {
  const card = {
    name,
    relationshipDescription: "",
    userCallName: "",
    personalityDescription: (result.personalityKeywords ?? []).join(CHIP_SEPARATOR),
  };
  return (
    <>
      <PersonaSummaryCard draft={card} speechStyles={result.speechStyleKeywords ?? []}>
        {result.speechStyleSummary && <p className={styles.summary}>{result.speechStyleSummary}</p>}
      </PersonaSummaryCard>
      <ExpressionList name={name} expressions={result.frequentExpressions ?? []} />
      <p className={styles.note}>
        찾은 내용은 다음 화면에 미리 채워 둘게요.
        <br />
        틀린 부분은 1/5, 2/5 화면에서 바로 고칠 수 있어요.
      </p>
      <button type="button" className={styles.linkButton} onClick={onBackToPick}>
        다른 사람으로 다시 고르기
      </button>
    </>
  );
}

/**
 * 페르소나 만들기 시작(③-2, F3b_Import). 카톡 대화가 있으면 파일 → 사람 고르기 → 분석 → 결과를 거쳐
 * 찾은 이름·성격·말투를 1단계에 넘기고, 없으면 바로 1단계로 간다.
 * 와이어프레임의 "이 중에 나는 누구인가요?"는 분석 API가 말투를 담을 사람 한 명만 받아서 뺐다.
 */
export default function PersonaCreateStart() {
  const navigate = useNavigate();
  const { goBack } = useGoBack(HOME_PATH);
  const importState = useKakaoImport();
  const { step, speakerName, jobId, result, error, isBusy } = importState;

  // 뒤로가기는 한 단계씩 돌아가고, 첫 단계에서만 직전 화면으로 간다.
  const handleBack = () => {
    if (step === "result") importState.backToPick();
    else if (step === "pick") importState.reset();
    else goBack();
  };
  // 이 화면을 방문 기록에서 1단계로 바꿔 끼운다. 1단계에서 그만두면 이 화면을 건너뛰고 들어오기 전 화면으로 간다.
  const goManual = () => navigate(NEW_PERSONA_PATH, { replace: true });
  const applyAndStart = () =>
    navigate(NEW_PERSONA_PATH, {
      replace: true,
      state: {
        kakaoImport: {
          analysisJobId: jobId,
          name: speakerName,
          personalities: result.personalityKeywords ?? [],
          speechStyles: result.speechStyleKeywords ?? [],
        },
      },
    });

  const [title, description] = HEADINGS[step];

  return (
    <main className={pageStyles.page}>
      <SettingsHeader title="페르소나 만들기 시작" onBack={handleBack} />
      <div>
        <h2 className={styles.heading}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>
      {step === "start" && (
        <>
          <FileCard isBusy={isBusy} onChoose={importState.chooseFile} />
          <ManualCard onClick={goManual} />
          <ExportGuide />
        </>
      )}
      {step === "pick" && <PickStep importState={importState} />}
      {step === "analyzing" && <StatusMessage message="말투와 성격을 찾는 중이에요…" />}
      {step === "result" && (
        <ResultStep name={speakerName} result={result} onBackToPick={importState.backToPick} />
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {step === "pick" && (
        <button
          type="button"
          className={settingsStyles.doneButton}
          onClick={importState.analyze}
          disabled={!speakerName || isBusy}
        >
          {isBusy ? "올리는 중…" : "말투 찾기"}
        </button>
      )}
      {step === "result" && (
        <button type="button" className={settingsStyles.doneButton} onClick={applyAndStart}>
          이대로 채우고 시작하기
        </button>
      )}
    </main>
  );
}
