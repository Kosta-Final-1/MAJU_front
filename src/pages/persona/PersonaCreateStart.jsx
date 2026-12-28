import { useId, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import GlassSheet from "../../components/common/GlassSheet.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import Bubble from "../../components/persona/create/Bubble.jsx";
import CreateScreen from "../../components/persona/create/CreateScreen.jsx";
import { Chip } from "../../components/persona/create/PickSheet.jsx";
import FindingDots from "../../components/persona/FindingDots.jsx";
import TalkIcon from "../../components/persona/TalkIcon.jsx";
import useGoBack from "../../hooks/common/useGoBack.js";
import useKakaoImport from "../../hooks/persona/useKakaoImport.js";
import useToneSearch from "../../hooks/persona/useToneSearch.js";
import { clearAppliedTone, isToneTarget, TONE_STATUS } from "../../utils/persona/toneSearch.js";
import styles from "./PersonaCreateStart.module.css";

const HOME_PATH = "/maju";
const NEW_PERSONA_PATH = "/personas/new";

// 시트 제목. 첫 단계(start)에서는 내보내기 안내를 보여주고, 찾기 시작하면(started) 고른 이름을 넣어 따로 만든다.
const SHEET_TITLES = {
  start: "대화 내보내는 방법",
  pick: "누구의 말투를 담을까요?",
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

/** "네, 있어요" 카드. 버튼처럼 보이는 label을 누르면 파일 선택 창이 열린다. 이미 찾는 중(findingName)이면 누를 수 없다. */
function FileCard({ isBusy, findingName, onChoose }) {
  const inputId = useId();
  const handleChange = (event) => {
    onChoose(event.target.files?.[0]);
    // 같은 파일을 다시 골라도 change가 일어나도록 비운다.
    event.target.value = "";
  };
  if (findingName) {
    return (
      <div role="status" className={styles.findingCard}>
        <TalkIcon />
        <span>
          <b>분석 중</b>
          <small>
            <FindingDots>{findingName}의 말투를 찾고 있어요</FindingDots>
          </small>
        </span>
      </div>
    );
  }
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

/**
 * 페르소나 만들기 시작(③-2, F3b_Import). 카톡 대화가 있으면 아래 시트에서 사람을 골라 말투 찾기를 시작하고,
 * 기다리지 않고 1단계로 간다. 다 찾으면 ToneSearchWatcher가 팝업으로 알린다. 대화가 없으면 바로 1단계로 간다.
 * 와이어프레임의 "이 중에 나는 누구인가요?"는 분석 API가 말투를 담을 사람 한 명만 받아서 뺐다.
 */
export default function PersonaCreateStart() {
  const navigate = useNavigate();
  const { goBack } = useGoBack(HOME_PATH);
  // 초안의 말투 찾기가 실패해 "다시 찾기"로 왔으면 그 초안에 이어서 찾는다.
  const { state } = useLocation();
  const draftId = state?.draftId ?? null;
  const basicInfoPath = draftId ? `/personas/drafts/${draftId}/step/1` : NEW_PERSONA_PATH;
  const importState = useKakaoImport({ personaId: draftId, isSettings: false });
  const { step, speakerName, error, isBusy } = importState;
  const search = useToneSearch();
  const isFinding = search?.status === TONE_STATUS.RUNNING;
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  // 시트가 다 내려간 뒤에 처음 단계로 되돌린다. 내려가는 동안 내용이 바뀌어 보이지 않게 하기 위해서다.
  const [isClosing, setIsClosing] = useState(false);
  // 시작 안내를 보는 동안 다 찾으면 안내를 닫고 완료 팝업에 자리를 내준다.
  const isSheetOpen = !isClosing && (isGuideOpen || (step === "started" ? isFinding : step !== "start"));

  const closeSheet = () => setIsClosing(true);
  const handleClosed = () => {
    setIsClosing(false);
    setIsGuideOpen(false);
    if (step !== "start") importState.reset();
  };

  // 이 화면을 방문 기록에서 1단계로 바꿔 끼운다. 1단계에서 그만두면 이 화면을 건너뛰고 들어오기 전 화면으로 간다.
  const goBasicInfo = () => slideToPage(() => navigate(basicInfoPath, { replace: true }));
  // 대화 없이 새로 시작하면, 전에 만들다 저장하지 않고 나간 페르소나의 말투가 섞이지 않게 버린다.
  const startManually = () => {
    if (!draftId && isToneTarget(search?.target, null)) clearAppliedTone(search.jobId);
    goBasicInfo();
  };
  const goHome = () => slideToPage(() => navigate(HOME_PATH, { replace: true }), true);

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
    started: (
      <>
        <button type="button" className={styles.primary} onClick={goBasicInfo}>
          다른 정보 먼저 적기
        </button>
        <button type="button" className={styles.later} onClick={goHome}>
          나중에 적을게요
        </button>
      </>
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
          title={step === "started" ? `${speakerName}의 말투를 찾기 시작했어요` : SHEET_TITLES[step]}
          // 올리는 동안 바깥을 잘못 눌러 닫히지 않게 한다.
          isSticky={isBusy}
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
          {step === "started" && (
            <>
              <div role="status" className={styles.finding}>
                <FindingDots>대화를 살펴보는 중</FindingDots>
              </div>
              <p className={styles.hint}>몇 분 걸릴 수 있어요. 다 찾으면 알려 드려요.</p>
            </>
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
      <FileCard
        isBusy={isBusy && step === "start"}
        findingName={isFinding && step !== "started" ? search.speakerName : ""}
        onChoose={importState.chooseFile}
      />
      <button type="button" className={styles.card} onClick={startManually}>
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
