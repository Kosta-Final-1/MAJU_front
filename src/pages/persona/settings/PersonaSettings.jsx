import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../../../components/common/ConfirmDialog.jsx";
import { ShortcutGroup, ShortcutTile } from "../../../components/common/ShortcutGrid.jsx";
import { movePhotoToPage, slideToPage } from "../../../components/common/pageSlide.js";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import useGoBack from "../../../hooks/common/useGoBack.js";
import usePersonaAlbum from "../../../hooks/album/usePersonaAlbum.js";
import usePersonaMemories from "../../../hooks/memory/usePersonaMemories.js";
import useDeletePersona from "../../../hooks/persona/useDeletePersona.js";
import usePersonaDetail from "../../../hooks/persona/usePersonaDetail.js";
import { andParticle, subjectParticle } from "../../../utils/persona/koreanParticle.js";
import PersonaPortrait from "../../../components/image/PersonaPortrait.jsx";
import styles from "./PersonaSettings.module.css";
import screenStyles from "../../../components/common/settingsScreen.module.css";

const HOME_PATH = "/maju";
const NOT_SET = "아직 없어요";
const DAY_MS = 24 * 60 * 60 * 1000;

// 만든 날을 1일째로 세서 "D+n"을 만든다. 날짜 경계는 사용자 기기 시간대 기준이다.
const daysTogether = (createdAt) => {
  const start = new Date(createdAt);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((today - start) / DAY_MS) + 1;
};

/** 불러온 페르소나로 그리는 설정 본문이다. */
function SettingsBody({ persona, memoryCount, photoCount, onGo, onAskDelete }) {
  const name = persona.name;

  return (
    <>
      <div className={styles.profile}>
        <div className={styles.avatar} data-slide-photo role="img" aria-label={`${name} 프로필 사진`}>
          <PersonaPortrait imageId={persona.imageId} name={name} />
        </div>
        <p className={styles.name}>{name}</p>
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
      <ShortcutGroup title="프로필" caption={`${name}${subjectParticle(name)} 누구인지`}>
        {/* 사진·이름·호칭·관계·성격·말투를 한 화면에서 바꾼다. */}
        <ShortcutTile icon="person" title="기본 정보" detail="이름·관계·성격·말투" onClick={() => onGo("basic")} />
        <ShortcutTile icon="file" title="카톡 대화 첨부" onClick={() => onGo("kakao")} />
      </ShortcutGroup>
      <ShortcutGroup title="날·추억" caption="대화할 때 참고해요">
        <ShortcutTile
          icon="day"
          title={`${name}의 날`}
          detail={memoryCount === null ? "불러오는 중" : `기억일 ${memoryCount}개`}
          onClick={() => onGo("days")}
        />
        <ShortcutTile
          icon="photo"
          title="추억 앨범"
          detail={photoCount === null ? "불러오는 중" : photoCount > 0 ? `사진 ${photoCount}장` : NOT_SET}
          onClick={() => onGo("album")}
        />
        <ShortcutTile icon="note" title="어떤 사람인지" onClick={() => onGo("more")} />
      </ShortcutGroup>
      <ShortcutGroup title="그 밖의 설정">
        <ShortcutTile icon="eye" title="페르소나 미리보기" detail="설정 한눈에 보기" onClick={() => onGo("preview")} />
        <ShortcutTile icon="trash" title="페르소나 삭제" detail="대화와 기억도 함께 지워져요" onClick={onAskDelete} isDanger />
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
  const { photos } = usePersonaAlbum(personaId);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  // 지우면 이 페르소나가 없어지므로 마주 홈으로 돌아간다. 뒤로 가기로 지운 설정에 오지 않게 바꿔 끼운다.
  const deleteState = useDeletePersona(() => navigate(HOME_PATH, { replace: true }));

  const { goBack } = useGoBack(HOME_PATH);
  // 마이페이지에서 사진을 타고 들어왔으면 그 사진 자리로 돌아간다.
  const { state } = useLocation();
  const goHome = () => (state?.fromMyPage ? movePhotoToPage(goBack) : slideToPage(goBack, true));
  // 설정 화면끼리는 바꿔 끼워서 설정 전체가 방문 기록 한 칸만 쓴다.
  // 기본 정보에는 사진이 있어서 여기 사진이 그 자리로 이어진다.
  const goTo = (section) => {
    const move = section === "basic" ? movePhotoToPage : slideToPage;
    move(() => navigate(`/personas/${personaId}/settings/${section}`, { replace: true, state }));
  };
  const askDelete = () => {
    deleteState.clearError();
    setIsDeleteOpen(true);
  };

  return (
    <main className={screenStyles.screen}>
      <SettingsHeader title="페르소나 설정" onBack={goHome} />
      {loadError ? (
        <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />
      ) : !persona ? (
        <StatusMessage message="설정을 불러오는 중이에요." />
      ) : (
        <SettingsBody
          persona={persona}
          memoryCount={memories ? memories.length : null}
          photoCount={photos ? photos.length : null}
          onGo={goTo}
          onAskDelete={askDelete}
        />
      )}
      <div className={styles.done}>
        <button type="button" className={styles.doneButton} onClick={goHome}>
          완료
        </button>
      </div>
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
