import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import GlassSheet from "../../components/common/GlassSheet.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import Bubble from "../../components/persona/create/Bubble.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import { ChipRow } from "../../components/persona/create/GlassSummary.jsx";
import { Chip } from "../../components/persona/create/PickSheet.jsx";
import useGoBack from "../../hooks/common/useGoBack.js";
import useKakaoImport from "../../hooks/persona/useKakaoImport.js";
import styles from "./PersonaCreateStart.module.css";

const HOME_PATH = "/maju";
const NEW_PERSONA_PATH = "/personas/new";

// 시트 제목. 카톡 가져오기 단계(step)마다 바뀌고, 첫 단계(start)에서는 내보내기 안내를 보여준다.
const SHEET_TITLES = {
  start: "대화 내보내는 방법",
  pick: "누구의 말투를 담을까요?",
  analyzing: "대화를 살펴보고 있어요",
  result: "이렇게 찾았어요",
};

const EXPORT_GUIDE = [
  "그 사람과의 대화방에서 오른쪽 위 ≡ 를 눌러요",
  "아래 설정(⚙)에서 ‘대화 내용 내보내기’를 눌러요",
  "‘텍스트만 보내기’로 휴대폰에 저장한 뒤 ‘네, 있어요’를 눌러요",
];

function CardIcon({ path }) {
  return (
    <span className={styles.icon} aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </span>
  );
}

/** 카톡 파일을 올리는 카드의 노란 카톡 그림이다. */
function TalkIcon() {
  return (
    <span className={styles.talkIcon} aria-hidden="true">
      <svg width="48" height="48" viewBox="-19 -87 580 580">
        <path
          fill="#3c2623"
          d="M271 39c99 0 180 63 180 141s-81 141-180 141q-16 0-31-2c-24 18-50 37-71 47-10 5-14 1-12-8 4-18 13-42 20-60C126 273 91 230 91 180 91 102 172 39 271 39z"
        />
        <path
          fill="none"
          stroke="#fee500"
          strokeWidth="25"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M146 150h50M171 150v66M204 216l29-66 29 66M214 197h38M290 150v66h30M349 150v66M390 150l-36 36 36 30"
        />
      </svg>
    </span>
  );
}

/** "네, 있어요" 카드. 버튼처럼 보이는 label을 누르면 파일 선택 창이 열린다. */
function FileCard({ isBusy, onChoose }) {
  const inputId = useId();
  const handleChange = (event) => {
    onChoose(event.target.files?.[0]);
    // 같은 파일을 다시 골라도 change가 일어나도록 비운다.
    event.target.value = "";
  };
  return (
    <>
      {/* PC·폰은 .txt, 맥북은 .csv로 내보낸다. 서버가 파일 첫 줄을 보고 형식을 구분한다. */}
      <input
        id={inputId}
        type="file"
        accept=".txt,.csv,text/plain,text/csv"
        className={styles.fileInput}
        onChange={handleChange}
        disabled={isBusy}
      />
      <label htmlFor={inputId} className={isBusy ? styles.busyCard : styles.card}>
        <TalkIcon />
        <span>
          <b>{isBusy ? "파일을 읽는 중이에요…" : "네, 있어요"}</b>
          <small>파일을 올리면 말투와 성격을 찾아 드려요</small>
        </span>
      </label>
    </>
  );
}

function PickBody({ importState }) {
  const { file, speakers, speakerName, setSpeakerName } = importState;
  return (
    <>
      <p className={styles.hint}>
        {file.name}에서 {speakers.length}명을 찾았어요
      </p>
      <div className={styles.speakers}>
        {speakers.map((name) => (
          <Chip key={name} name={name} isSelected={name === speakerName} onClick={() => setSpeakerName(name)} />
        ))}
      </div>
    </>
  );
}

/** 찾은 성격·말투와 자주 쓰는 표현을 보여준다. 이름은 고른 사람의 카톡 이름이다. */
function ResultBody({ name, result, onBackToPick }) {
  const expressions = result.frequentExpressions ?? [];
  return (
    <>
      <p className={styles.hint}>
        {expressions.length > 0
          ? `${name}님이 자주 쓰는 표현이에요`
          : "예시로 보여 줄 만한 표현을 찾지 못했어요"}
      </p>
      {expressions.length > 0 && (
        <ul className={styles.expressions}>
          {expressions.map((text, index) => (
            <li key={text} className={styles.expression} style={{ "--order": index }}>
              {text}
            </li>
          ))}
        </ul>
      )}
      <div className={styles.found}>
        <ChipRow label="성격" names={result.personalityKeywords ?? []} />
        <ChipRow label="말투" names={result.speechStyleKeywords ?? []} />
        {result.speechStyleSummary && <p>{result.speechStyleSummary}</p>}
      </div>
      <p className={styles.note}>틀린 부분은 다음 화면에서 고칠 수 있어요</p>
      <button type="button" className={styles.link} onClick={onBackToPick}>
        다른 사람으로 다시 고르기
      </button>
    </>
  );
}

/**
 * 페르소나 만들기 시작(③-2, F3b_Import). 카톡 대화가 있으면 아래 시트에서 사람 고르기 → 분석 → 결과를 거쳐
 * 찾은 이름·성격·말투를 1단계에 넘기고, 없으면 바로 1단계로 간다.
 * 와이어프레임의 "이 중에 나는 누구인가요?"는 분석 API가 말투를 담을 사람 한 명만 받아서 뺐다.
 */
export default function PersonaCreateStart() {
  const navigate = useNavigate();
  const { goBack } = useGoBack(HOME_PATH);
  const importState = useKakaoImport();
  const { step, speakerName, jobId, result, error, isBusy } = importState;
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  // 시트가 다 내려간 뒤에 처음 단계로 되돌린다. 내려가는 동안 내용이 바뀌어 보이지 않게 하기 위해서다.
  const [isClosing, setIsClosing] = useState(false);
  const isSheetOpen = !isClosing && (isGuideOpen || step !== "start");

  const closeSheet = () => setIsClosing(true);
  const handleClosed = () => {
    setIsClosing(false);
    setIsGuideOpen(false);
    if (step !== "start") importState.reset();
  };

  // 이 화면을 방문 기록에서 1단계로 바꿔 끼운다. 1단계에서 그만두면 이 화면을 건너뛰고 들어오기 전 화면으로 간다.
  const goManual = () => slideToPage(() => navigate(NEW_PERSONA_PATH, { replace: true }));
  const applyAndStart = () =>
    slideToPage(() =>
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
      }),
    );

  const errorText = error && (
    <p role="alert" className={styles.error}>
      {error}
    </p>
  );
  const sheetFooter = {
    start: (
      <button type="button" className={styles.primary} onClick={closeSheet}>
        알겠어요
      </button>
    ),
    pick: (
      <button type="button" className={styles.primary} onClick={importState.analyze} disabled={!speakerName || isBusy}>
        {isBusy ? "올리는 중…" : "말투 찾기"}
      </button>
    ),
    result: (
      <button type="button" className={styles.primary} onClick={applyAndStart}>
        이대로 채우고 시작하기
      </button>
    ),
  };

  return (
    <CreateScreen
      onBack={() => slideToPage(goBack, true)}
      isSheetOpen={isSheetOpen}
      bodyClassName={styles.body}
      overlay={
        <GlassSheet
          isOpen={isSheetOpen}
          title={SHEET_TITLES[step]}
          // 분석은 오래 걸려서, 바깥을 잘못 눌러 결과를 잃지 않게 한다.
          isSticky={isBusy || step === "analyzing" || step === "result"}
          onClose={closeSheet}
          onClosed={handleClosed}
          footer={sheetFooter[step]}
        >
          {step === "start" && (
            <ol className={styles.guide}>
              {EXPORT_GUIDE.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ol>
          )}
          {step === "pick" && <PickBody importState={importState} />}
          {step === "analyzing" && (
            <>
              <p role="status" className={styles.hint}>
                조금만 기다려 주세요. 길면 1분쯤 걸려요.
              </p>
              <div className={styles.dots} aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </>
          )}
          {step === "result" && (
            <ResultBody name={speakerName} result={result} onBackToPick={importState.backToPick} />
          )}
          {step !== "start" && errorText}
        </GlassSheet>
      }
    >
      <Bubble isBig />
      <div className={styles.copy}>
        <h1>
          그 사람과 나눈
          <br />
          카톡 대화가 있나요?
        </h1>
        <p>대화가 있으면 말투를 더 닮게 만들 수 있어요</p>
      </div>
      <FileCard isBusy={isBusy && step === "start"} onChoose={importState.chooseFile} />
      <button type="button" className={styles.card} onClick={goManual}>
        <CardIcon path="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1z" />
        <span>
          <b>아니요, 없어요</b>
          <small>괜찮아요, 하나씩 같이 만들어 봐요</small>
        </span>
      </button>
      {step === "start" && errorText}
      <button type="button" className={styles.link} onClick={() => setIsGuideOpen(true)}>
        카톡 대화는 어떻게 내보내나요?
      </button>
    </CreateScreen>
  );
}
