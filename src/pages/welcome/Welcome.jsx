import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import PopupDialog from "../../components/common/PopupDialog.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import FriendsScene from "../../components/scene/FriendsScene.jsx";
import ThirdPartyConsentSheet from "../../components/welcome/ThirdPartyConsentSheet.jsx";
import { endOnboarding, isOnboarding } from "../../components/welcome/onboardingFlag.js";
import useWelcomeStatus from "../../hooks/member/useWelcomeStatus.js";
import { clearMyInfoDraft, readMyInfoDraft } from "../../utils/member/myInfoDraft.js";
import sheetStyles from "../../components/common/GlassSheet.module.css";
import styles from "./Welcome.module.css";

const MY_INFO_PATH = "/welcome/my-info";
// 새로 만들기는 카톡 대화가 있는지 묻는 만들기 시작 화면부터 간다.
const NEW_PERSONA_PATH = "/personas/new/start";
const HOME_PATH = "/maju";

// 시작 안내 팝업(F2_Welcome ⓒ)에 보여줄 세 가지.
const START_NOTES = [
  {
    title: "설정에서 더 자세히 바꿀 수 있어요",
    text: "페르소나 사진 옆의 설정을 누르면 말투, 기억, 기억일 같은 상세 설정을 할 수 있어요.",
  },
  {
    title: "그리운 사람과의 기억을 이어 줘요",
    text: "마주하다는 그리운 사람과의 기억을 이어 주는 서비스입니다.",
  },
  {
    title: "AI가 만든 대화예요",
    text: "대화 내용은 실제 인물의 의사가 아닌, AI가 만든 내용임을 분명히 안내합니다.",
  },
];

/** 화면 위쪽 문장. 지금 단계에 맞는 말이 하나씩 나타났다 사라진다. */
function getGreetingLines(nickname, isInfoDone, isReady) {
  if (isReady) return ["모든 준비가 끝났어요", "이제 마주하러 가 볼까요?"];
  if (isInfoDone) {
    return [`고마워요, ${nickname}님`, "이제 누구를 마주할까요?", "보고 싶은 그 사람을 만들어 주세요"];
  }
  return [`반가워요, ${nickname}님`, "마주하기 전에, 두 가지만 준비해 주세요", "먼저 나를 알려 주세요"];
}

/** 문장을 하나씩 보여준다. 화면 낭독기에는 한 번에 모두 들려준다. */
function FadingLines({ lines }) {
  const [index, setIndex] = useState(0);
  return (
    <h1 className={styles.greeting} aria-label={lines.join(". ")}>
      <span key={index} className={styles.line} aria-hidden="true" onAnimationEnd={() => setIndex(index + 1)}>
        {lines[index % lines.length]}
      </span>
    </h1>
  );
}

/** 체크 표시 원. 끝낸 단계 카드 왼쪽에 둔다. */
function DoneMark() {
  return (
    <span className={`${styles.mark} ${styles.doneMark}`} aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06163a" strokeWidth="3"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12l5 5 9-10" />
      </svg>
    </span>
  );
}

/**
 * 준비 카드 하나. 상태는 셋이다.
 * - done: 끝냄. 누르면 고치러 간다.
 * - active: 지금 할 차례. 테두리를 강조한다.
 * - locked: 앞 단계를 먼저 해야 해서 누를 수 없다.
 */
function StepCard({ number, state, title, text, onClick }) {
  if (state === "locked") {
    return (
      <div className={`${styles.card} ${styles.lockedCard}`} aria-disabled="true">
        <span className={styles.mark} aria-hidden="true">{number}</span>
        <span className={styles.cardText}>
          <strong>{title}</strong>
          <small>{text}</small>
        </span>
      </div>
    );
  }
  const isDone = state === "done";
  return (
    <button type="button" className={`${styles.card} ${isDone ? "" : styles.activeCard}`} onClick={onClick}>
      {isDone ? <DoneMark /> : <span className={styles.mark} aria-hidden="true">{number}</span>}
      <span className={styles.cardText}>
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
      {isDone ? <span className={styles.editLabel}>수정</span> : <span className={styles.arrow} aria-hidden="true">›</span>}
    </button>
  );
}

/**
 * 처음 온 사람의 환영 화면(F2_Welcome ⓐⓑⓒ). 나의 정보 → 페르소나 만들기 두 가지를 마치면 시작할 수 있다.
 * 예전에 나의 정보를 입력해 둔 사람에게는 보여주지 않고, 페르소나가 없으면 만들기로, 있으면 마주 홈으로 보낸다.
 * 완성된 페르소나가 이미 있으면 첫 사용자가 아니라서 마주 홈으로 보낸다.
 * 단, 첫 페르소나를 막 만들고 돌아온 경우(state.afterCreate)는 2/2 화면을 보여준다.
 */
export default function Welcome() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { status, loadError, retry } = useWelcomeStatus();
  // 열린 팝업: resume(E17 이어 쓰기) · fresh(처음부터 확인) · consent(T05) · notice(시작 안내)
  const [dialog, setDialog] = useState("");
  const closeDialog = () => setDialog("");

  if (loadError) {
    return (
      <main className="phone">
        <div className={styles.screen}>
          <div className={styles.notice}>
            <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
          </div>
        </div>
      </main>
    );
  }
  if (!status) {
    return (
      <main className="phone">
        <div className={styles.screen}>
          <div className={styles.notice}>
            <StatusMessage message="불러오는 중이에요." />
          </div>
        </div>
      </main>
    );
  }

  const { profile, activePersonas } = status;
  const hasPersona = activePersonas.length > 0;
  // 생일은 나의 정보에서만 필수로 받는다. 생일이 있으면 나의 정보를 마친 것으로 본다.
  const isInfoDone = Boolean(profile.birthday);
  if (isInfoDone && !isOnboarding(profile.id)) {
    return <Navigate to={hasPersona ? HOME_PATH : NEW_PERSONA_PATH} replace />;
  }
  if (hasPersona && state?.afterCreate !== true) return <Navigate to={HOME_PATH} replace />;

  const doneCount = Number(isInfoDone) + Number(hasPersona);
  const isReady = doneCount === 2;

  const goTo = (path, options) => slideToPage(() => navigate(path, options));

  // 나의 정보 카드: 임시 저장한 초안이 있으면 E17로 먼저 묻는다.
  const handleInfoClick = () => {
    if (!isInfoDone && readMyInfoDraft(profile.id)) setDialog("resume");
    else goTo(MY_INFO_PATH);
  };
  const startFresh = () => {
    clearMyInfoDraft(profile.id);
    goTo(MY_INFO_PATH);
  };
  const handlePersonaClick = () => {
    if (hasPersona) goTo(`/personas/${activePersonas[0].personaId}/settings`);
    else setDialog("consent");
  };

  const isConsentOpen = dialog === "consent";

  return (
    <main className={`phone ${sheetStyles.root}`}>
      <div className={`${styles.screen} ${isConsentOpen ? sheetStyles.behind : sheetStyles.layer}`} inert={isConsentOpen}>
        <div className={styles.glow}></div>
        <FriendsScene isJoyful={isInfoDone && !hasPersona} isPaired={isReady} />
        <FadingLines lines={getGreetingLines(profile.nickname, isInfoDone, isReady)} />
        <section className={styles.steps} aria-label="시작 준비">
          <div className={styles.progress}>
            <span className={doneCount > 0 ? styles.filledBar : styles.bar}></span>
            <span className={isReady ? styles.filledBar : styles.bar}></span>
            <span>{doneCount} / 2</span>
          </div>
          <StepCard
            number={1}
            state={isInfoDone ? "done" : "active"}
            title={isInfoDone ? "입력이 완료되었어요" : "나의 정보 입력하기"}
            text={isInfoDone ? "나중에 마이 페이지에서 수정할 수 있어요" : "닉네임과 생일을 적어요. 1분이면 끝나요."}
            onClick={handleInfoClick}
          />
          <StepCard
            number={2}
            state={hasPersona ? "done" : isInfoDone ? "active" : "locked"}
            title={hasPersona ? "페르소나 생성이 완료되었어요" : "페르소나 만들기"}
            text={
              hasPersona
                ? "나중에 페르소나 설정에서 수정할 수 있어요"
                : isInfoDone
                  ? "마주하고 싶은 그 사람을 만들어요."
                  : "나의 정보를 먼저 입력해 주세요"
            }
            onClick={handlePersonaClick}
          />
        </section>
        <div className={styles.gap}></div>
        <div className={styles.footer}>
          <button type="button" className={styles.startButton} disabled={!isReady} onClick={() => setDialog("notice")}>
            시작하기
          </button>
        </div>
      </div>

      {dialog === "resume" && (
        <ConfirmDialog
          title="쓰던 나의 정보가 있어요"
          message="쓴 내용은 그대로 남아 있어요. 이어서 쓸까요?"
          cancelLabel="처음부터"
          confirmLabel="이어서 쓰기"
          onCancel={() => setDialog("fresh")}
          onConfirm={() => goTo(MY_INFO_PATH)}
        />
      )}
      {dialog === "fresh" && (
        <ConfirmDialog
          title="처음부터 다시 쓸까요?"
          message="전에 입력한 나의 정보가 모두 사라지고, 되돌릴 수 없어요."
          isDanger
          onCancel={() => setDialog("resume")}
          onConfirm={startFresh}
        />
      )}
      <ThirdPartyConsentSheet isOpen={isConsentOpen} onClose={closeDialog} onAgree={() => goTo(NEW_PERSONA_PATH)} />
      {dialog === "notice" && (
        <PopupDialog
          title="마주하기 전에 알아 두세요"
          onClose={closeDialog}
          footer={
            <button type="button" className={styles.noticeButton} onClick={() => {
              endOnboarding();
              goTo(HOME_PATH, { replace: true });
            }}>
              확인
            </button>
          }
        >
          <ul className={styles.notes}>
            {START_NOTES.map((note) => (
              <li key={note.title}>
                <strong>{note.title}</strong>
                <span>{note.text}</span>
              </li>
            ))}
          </ul>
        </PopupDialog>
      )}
    </main>
  );
}
