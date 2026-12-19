import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../../../components/common/ConfirmDialog.jsx";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import usePersonaMemories from "../../../hooks/memory/usePersonaMemories.js";
import useDeletePersona from "../../../hooks/persona/useDeletePersona.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import { andParticle, quoteParticle, subjectParticle } from "../../../utils/persona/koreanParticle.js";
import { splitChips } from "../../../utils/persona/splitChips.js";
import { splitSpeechStyle } from "../../../utils/persona/speechStyleText.js";
import styles from "./PersonaSettings.module.css";
import pageStyles from "../PersonaBasicInfo.module.css";

const HOME_PATH = "/maju";
const CHIP_JOINER = " · ";
const NOT_SET = "아직 없어요";
const DAY_MS = 24 * 60 * 60 * 1000;
// 준비 중인 칸(사진)을 누르면 보여줄 안내다.
const NOT_READY = "준비 중이에요.";

// 칩 이름 몇 개를 " · "로 이어 바로가기 칸의 작은 글씨로 쓴다.
const joinOrEmpty = (names) => (names.length > 0 ? names.join(CHIP_JOINER) : NOT_SET);

// 만든 날을 1일째로 세서 "D+n"을 만든다. 날짜 경계는 사용자 기기 시간대 기준이다.
const daysTogether = (createdAt) => {
  const start = new Date(createdAt);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((today - start) / DAY_MS) + 1;
};

/** 바로가기 칸 하나다. 제목과 지금 값을 작게 보여준다. */
function ShortcutTile({ title, detail, onClick, isDanger = false }) {
  return (
    <button type="button" className={styles.tile} onClick={onClick}>
      <span className={isDanger ? styles.tileTitleDanger : styles.tileTitle}>{title}</span>
      <span className={styles.tileDetail}>{detail}</span>
    </button>
  );
}

/** 바로가기 칸 묶음이다. columns로 한 줄에 몇 칸 놓을지 정한다. */
function ShortcutGroup({ title, caption, columns, children }) {
  return (
    <section className={styles.group}>
      <div className={styles.groupHead}>
        <h2 className={styles.groupTitle}>{title}</h2>
        {caption && <span className={styles.groupCaption}>{caption}</span>}
      </div>
      <div className={columns === 3 ? styles.grid3 : styles.grid2}>{children}</div>
    </section>
  );
}

/** 불러온 페르소나로 그리는 설정 본문이다. */
function SettingsBody({ persona, memoryCount, onGo, onNotReady, onAskDelete }) {
  const relationships = splitChips(persona.relationshipDescription);
  const { speechStyles } = splitSpeechStyle(persona.speechStyle);
  const background = persona.backgroundRules?.trim() ?? "";
  const userCallName = persona.userCallName ?? "";
  const name = persona.name;

  return (
    <>
      <div className={styles.profile}>
        {/* 사진 API가 아직 없어서 빈 자리만 보여준다. */}
        <div className={styles.avatar} role="img" aria-label="프로필 사진 없음">
          📷
        </div>
        <div className={styles.profileText}>
          <p className={styles.name}>{name}</p>
          <p className={styles.profileSub}>
            {relationships.join(CHIP_JOINER)} · 나를 &quot;{userCallName}&quot;{quoteParticle(userCallName)} 불러요
          </p>
        </div>
      </div>
      {/* 와이어프레임의 "그 사람 생일 D-n"은 페르소나 생일 칸이 없어서 뺐다. */}
      <dl className={styles.stats}>
        <div>
          <dt>함께한 날</dt>
          <dd>D+{daysTogether(persona.createdAt)}</dd>
        </div>
        <div>
          <dt>{name}의 날</dt>
          <dd>{memoryCount === null ? "…" : `${memoryCount}개`}</dd>
        </div>
      </dl>
      <ShortcutGroup title="기본 정보" caption={`${name}${subjectParticle(name)} 누구인지`} columns={3}>
        <ShortcutTile title="프로필 사진" detail="준비 중" onClick={onNotReady} />
        <ShortcutTile title="이름·호칭" detail={`${name} · ${userCallName}`} onClick={() => onGo("basic")} />
        <ShortcutTile title="관계" detail={joinOrEmpty(relationships)} onClick={() => onGo("basic")} />
      </ShortcutGroup>
      <ShortcutGroup title="성격·말투" caption={`AI가 ${name}답게 말하도록`} columns={3}>
        <ShortcutTile
          title="성격"
          detail={joinOrEmpty(splitChips(persona.personalityDescription))}
          onClick={() => onGo("basic")}
        />
        <ShortcutTile title="말투" detail={joinOrEmpty(speechStyles)} onClick={() => onGo("tone")} />
        <ShortcutTile title="카톡 대화 첨부" detail="대화 TXT" onClick={() => onGo("kakao")} />
      </ShortcutGroup>
      <ShortcutGroup title="날·더 알려 주기" caption="대화할 때 참고해요" columns={2}>
        <ShortcutTile
          title={`${name}의 날`}
          detail={memoryCount === null ? "불러오는 중" : `기억일 ${memoryCount}개`}
          onClick={() => onGo("days")}
        />
        <ShortcutTile title="어떤 사람인지" detail={background || NOT_SET} onClick={() => onGo("more")} />
      </ShortcutGroup>
      <ShortcutGroup title="그 밖의 설정" columns={2}>
        <ShortcutTile title="페르소나 삭제" detail="대화와 기억도 함께 지워져요" onClick={onAskDelete} isDanger />
        <ShortcutTile title="전체 미리보기" detail="설정 한눈에 보기" onClick={() => onGo("preview")} />
      </ShortcutGroup>
    </>
  );
}

/**
 * 페르소나 설정 홈(R1_Detail). 지금 설정을 보여주고 각 설정 화면으로 보내는 바로가기를 모았다.
 * 각 화면이 따로 저장하므로 이 화면에는 저장할 값이 없다. 아래 버튼은 마주 홈으로 돌아간다.
 */
export default function PersonaSettings() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { persona, loadError, retry } = usePersonaDetail(personaId);
  const { memories } = usePersonaMemories(personaId);
  const [notice, setNotice] = useState("");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  // 지우면 이 페르소나가 없어지므로 마주 홈으로 돌아간다. 뒤로 가기로 지운 설정에 오지 않게 바꿔 끼운다.
  const deleteState = useDeletePersona(() => navigate(HOME_PATH, { replace: true }));

  const goHome = () => navigate(HOME_PATH);
  // 설정 화면끼리는 바꿔 끼워서 설정 전체가 방문 기록 한 칸만 쓴다.
  const goTo = (section) => navigate(`/personas/${personaId}/settings/${section}`, { replace: true });
  const askDelete = () => {
    deleteState.clearError();
    setIsDeleteOpen(true);
  };

  return (
    <main className={pageStyles.page}>
      <SettingsHeader title="페르소나 설정" onBack={goHome} />
      {loadError ? (
        <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
      ) : !persona ? (
        <StatusMessage message="설정을 불러오는 중이에요." />
      ) : (
        <SettingsBody
          persona={persona}
          memoryCount={memories ? memories.length : null}
          onGo={goTo}
          onNotReady={() => setNotice(NOT_READY)}
          onAskDelete={askDelete}
        />
      )}
      {notice && (
        <p role="status" className={styles.notice}>
          {notice}
        </p>
      )}
      <button type="button" className={styles.doneButton} onClick={goHome}>
        완료
      </button>
      {isDeleteOpen && persona && (
        <ConfirmDialog
          title="페르소나를 삭제할까요?"
          message={`${persona.name}${andParticle(persona.name)}의 대화, 기억, 기억일이 함께 지워지고 되돌릴 수 없어요.`}
          confirmLabel="삭제 확인"
          isDanger
          isBusy={deleteState.isDeleting}
          error={deleteState.deleteError}
          onCancel={() => setIsDeleteOpen(false)}
          onConfirm={() => deleteState.remove(personaId)}
        />
      )}
    </main>
  );
}
