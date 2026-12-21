import { useId } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PersonaSummaryCard from "../../../components/persona/PersonaSummaryCard.jsx";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import useKakaoImport from "../../../hooks/persona/useKakaoImport.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import useSavePersonaSettings from "../../../hooks/persona/useSavePersonaSettings.js";
import { CHIP_SEPARATOR } from "../../../utils/persona/toPersonaRequest.js";
import { joinSpeechStyle, splitSpeechStyle } from "../../../utils/persona/speechStyleText.js";
import styles from "./PersonaSettingsKakao.module.css";
import pageStyles from "../PersonaBasicInfo.module.css";
import settingsStyles from "./PersonaSettings.module.css";

// 단계마다 바뀌는 제목과 설명이다.
const HEADINGS = {
  start: ["혹시, 그 사람과 나눈\n카톡 대화가 있나요?", "카톡 대화를 올리면 말투와 성격을 다시 찾아 더해 줘요."],
  pick: ["누구의 말투를 담을지\n골라 주세요.", "대화에 여러 사람이 있으면 고른 사람의 말만 살펴봐요."],
  analyzing: ["대화를 살펴보고 있어요.", "조금만 기다려 주세요. 길면 1분쯤 걸려요."],
  result: ["이렇게 찾았어요.", "대화에서 찾은 내용이에요. 반영하기 전에 확인해 주세요."],
};

/** 카톡 대화 내보내기 방법 안내다. */
function ExportGuide() {
  return (
    <ol className={styles.guide}>
      <li>그 사람과의 대화방에서 오른쪽 위 ≡ 를 눌러요</li>
      <li>아래 설정(⚙) → 대화 내용 내보내기를 눌러요</li>
      <li>텍스트만 보내기로 휴대폰에 저장한 뒤 '네, 있어요'를 눌러요</li>
    </ol>
  );
}

/** 1단계: 파일 고르기. 버튼처럼 보이는 label을 누르면 파일 선택 창이 열린다. */
function FileStep({ isBusy, onChoose }) {
  const inputId = useId();
  const handleChange = (event) => {
    onChoose(event.target.files?.[0]);
    // 같은 파일을 다시 골라도 change가 일어나도록 비운다.
    event.target.value = "";
  };
  return (
    <>
      <label htmlFor={inputId} className={isBusy ? styles.fileCardBusy : styles.fileCard}>
        <span className={styles.fileIcon} aria-hidden="true">
          TXT
        </span>
        <span className={styles.fileText}>
          <b>{isBusy ? "파일을 읽는 중이에요…" : "네, 있어요"}</b>
          <span>카톡 대화 내보내기 파일(.txt)을 올리면 말투와 성격을 찾아 채워 드려요</span>
        </span>
      </label>
      <input
        id={inputId}
        type="file"
        accept=".txt,text/plain"
        className={styles.fileInput}
        onChange={handleChange}
        disabled={isBusy}
      />
      <ExportGuide />
    </>
  );
}

/** 2단계: 올린 파일과, 말투를 담을 사람 고르기. */
function PickStep({ importState }) {
  const { file, speakers, speakerName, setSpeakerName, reset } = importState;
  return (
    <>
      <div className={styles.fileRow}>
        <span className={styles.fileName}>{file.name}</span>
        <span className={styles.fileMeta}>{speakers.length}명이 말했어요</span>
        <button type="button" className={styles.smallButton} onClick={reset}>
          다시 올리기
        </button>
      </div>
      <fieldset className={styles.speakers}>
        <legend className={styles.label}>누구의 말투를 담을까요? *</legend>
        {speakers.map((name) => (
          <label key={name} className={name === speakerName ? styles.speakerOn : styles.speaker}>
            <input
              type="radio"
              name="speaker"
              value={name}
              checked={name === speakerName}
              onChange={() => setSpeakerName(name)}
            />
            {name}
          </label>
        ))}
      </fieldset>
    </>
  );
}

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
      <h3 className={styles.label}>대화에서 찾은 {persona.name}의 자주 쓰는 표현</h3>
      {expressions.length > 0 ? (
        <ul className={styles.bubbles}>
          {expressions.map((text) => (
            <li key={text} className={styles.bubble}>
              {text}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.muted}>예시로 보여 줄 만한 표현을 찾지 못했어요.</p>
      )}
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
  const { personaId } = useParams();
  const detail = usePersonaDetail(personaId);
  const importState = useKakaoImport();
  const saveState = useSavePersonaSettings(personaId);
  const { step, result, error, isBusy } = importState;
  const goSettings = () => navigate(`/personas/${personaId}/settings`, { replace: true });
  // 뒤로가기는 한 단계씩 돌아가고, 첫 단계에서만 설정 홈으로 간다.
  const handleBack = () => {
    if (step === "result") importState.backToPick();
    else if (step === "pick") importState.reset();
    else goSettings();
  };

  // 찾은 성격·말투로 바꿔 저장한다. 말투 메모는 사용자가 직접 쓴 것이라 그대로 둔다.
  const handleApply = () => {
    const { memo } = splitSpeechStyle(detail.persona.speechStyle);
    saveState.submit({
      personalityDescription: (result.personalityKeywords ?? []).join(CHIP_SEPARATOR),
      speechStyle: joinSpeechStyle({ speechStyles: result.speechStyleKeywords ?? [], memo }),
    });
  };

  const [title, description] = HEADINGS[step];
  const shownError = error || saveState.submitError;

  return (
    <main className={pageStyles.page}>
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
          {step === "start" && <FileStep isBusy={isBusy} onChoose={importState.chooseFile} />}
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
