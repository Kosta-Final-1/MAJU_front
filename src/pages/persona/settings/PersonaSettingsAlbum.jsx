import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { deleteAlbumPhoto } from "../../../api/persona/albumApi.js";
import AlbumCards from "../../../components/album/AlbumCards.jsx";
import AlbumPhoto from "../../../components/album/AlbumPhoto.jsx";
import AlbumPhotoDialog from "../../../components/album/AlbumPhotoDialog.jsx";
import AlbumShare from "../../../components/album/AlbumShare.jsx";
import AlbumUploadButton from "../../../components/album/AlbumUploadButton.jsx";
import ConfirmDialog from "../../../components/common/ConfirmDialog.jsx";
import DraftLoadError from "../../../components/persona/DraftLoadError.jsx";
import { slideInPage, slideToPage } from "../../../components/common/pageSlide.js";
import screenStyles from "../../../components/common/settingsScreen.module.css";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import usePersonaAlbum from "../../../hooks/album/usePersonaAlbum.js";
import usePersonaName from "../../../hooks/persona/usePersonaName.js";
import { andParticle, subjectParticle } from "../../../utils/persona/koreanParticle.js";
import memoryStyles from "../../../components/memory/Memory.module.css";
import styles from "../../../components/album/AlbumBook.module.css";

const TITLES = { cards: "추억 앨범", all: "모든 사진", share: "공유" };

/** 지금 보는 사진을 흐리게 깐 배경이다. 넘길 때 바로 이어지도록 양옆 사진도 미리 깔아 둔다. */
function Backdrop({ photos, index }) {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      {photos.map((photo, position) =>
        Math.abs(position - index) > 1 ? null : (
          <div key={photo.imageId} className={position === index ? styles.backOn : styles.back}>
            <AlbumPhoto imageId={photo.imageId} />
          </div>
        ),
      )}
    </div>
  );
}

/** 사진을 보여줄 수 없을 때의 안내다: 실패, 불러오는 중, 아직 사진 없음. */
function AlbumNotice({ album, name }) {
  if (album.hasError) {
    return <StatusMessage message="추억 앨범을 불러오지 못했어요." isError actionLabel="다시 시도" onAction={album.retry} />;
  }
  if (!album.photos) return <StatusMessage message="추억 앨범을 불러오는 중이에요." />;
  return (
    <div className={memoryStyles.empty}>
      <p className={memoryStyles.emptyTitle}>아직 추억 사진이 없어요</p>
      <p className={memoryStyles.emptyText}>
        {name}{andParticle(name)} 함께한 사진을 넣고 사진 이야기를 남겨 보세요.
        <br />
        대화방에서 사진을 보내면 {name}{subjectParticle(name)} 그때를 떠올려요.
      </p>
    </div>
  );
}

/**
 * 페르소나 설정 › 추억 앨범(P_Set_Album). 사진을 한 장씩 넘겨 보고, "모든 사진 보기"와 "공유"는 이 화면 안에서 바뀐다.
 * 사진을 누르면 크게 보기 팝업에서 사진 이야기를 고치거나 사진을 지운다. 사진은 넣을 때마다 바로 저장된다.
 */
export default function PersonaSettingsAlbum() {
  const navigate = useNavigate();
  const { state } = useLocation(); // 마이페이지에서 왔는지를 설정 홈에 그대로 돌려준다
  const { personaId } = useParams();
  const { name: loadedName, source } = usePersonaName(personaId, true);
  const album = usePersonaAlbum(personaId);
  const [view, setView] = useState("cards"); // cards(한 장씩) · all(모든 사진) · share(공유)
  const [pickedIndex, setPickedIndex] = useState(0);
  const [openedPhoto, setOpenedPhoto] = useState(null);
  const [deletingPhoto, setDeletingPhoto] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const name = loadedName ?? "그 사람";
  const settingsUrl = `/personas/${personaId}/settings`;
  const photos = album.photos ?? [];
  const index = Math.max(0, Math.min(pickedIndex, photos.length - 1)); // 마지막 사진을 지우면 그 앞 사진을 본다
  const handleBack = () => {
    if (view === "all") slideInPage(() => setView("cards"), true);
    else if (view === "share") setView("cards");
    else slideToPage(() => navigate(settingsUrl, { replace: true, state }), true);
  };
  const openFromAll = (position) =>
    slideInPage(() => {
      setPickedIndex(position);
      setView("cards");
    }, true);

  const replacePhoto = (saved) =>
    album.setPhotos((photos) => photos.map((photo) => (photo.imageId === saved.imageId ? saved : photo)));
  const handleAdded = (added) => {
    album.setPhotos((photos) => [added, ...(photos ?? [])]);
    setPickedIndex(0);
  };
  const handleAskDelete = (photo) => {
    setOpenedPhoto(null);
    setDeleteError("");
    setDeletingPhoto(photo);
  };
  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteAlbumPhoto(personaId, deletingPhoto.imageId);
      album.setPhotos((photos) => photos.filter((photo) => photo.imageId !== deletingPhoto.imageId));
      setDeletingPhoto(null);
    } catch {
      setDeleteError("사진을 지우지 못했어요. 다시 시도해 주세요.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className={`${screenStyles.screen} ${styles.page}`}>
      {photos.length > 0 && <Backdrop photos={photos} index={index} />}
      <SettingsHeader title={TITLES[view]} onBack={handleBack} />
      {source.loadError ? (
        <DraftLoadError draft={source} />
      ) : photos.length === 0 ? (
        <>
          <div className={styles.message}><AlbumNotice album={album} name={name} /></div>
          {album.photos && (
            <div className={styles.bottom}>
              <div><AlbumUploadButton personaId={personaId} onAdded={handleAdded} /></div>
            </div>
          )}
        </>
      ) : view === "all" ? (
        <ul className={styles.all}>
          {photos.map((photo, position) => (
            <li key={photo.imageId}>
              <button type="button" aria-label={photo.caption || "추억 사진"} onClick={() => openFromAll(position)}>
                <AlbumPhoto imageId={photo.imageId} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <>
          {view === "cards" && (
            <button type="button" className={styles.seeAll} onClick={() => slideInPage(() => setView("all"))}>
              모든 사진 보기
            </button>
          )}
          {/* 사진을 넣으면 새 사진이 맨 앞에 오므로, 줄을 새로 그려 처음 사진부터 보여준다. */}
          <AlbumCards key={photos[0].imageId} photos={photos} index={index} startIndex={index}
            isLocked={view === "share"} onChange={setPickedIndex} onOpen={setOpenedPhoto} />
          <div className={styles.bottom}>
            {view === "share" ? (
              <AlbumShare imageId={photos[index].imageId} />
            ) : (
              <>
                <p className={styles.count}><b>{index + 1}</b> / {photos.length}</p>
                <div className={styles.actions}>
                  <AlbumUploadButton personaId={personaId} onAdded={handleAdded} />
                  <button type="button" className={styles.shareButton} onClick={() => setView("share")}>공유</button>
                </div>
              </>
            )}
          </div>
        </>
      )}
      {openedPhoto && (
        <AlbumPhotoDialog personaId={personaId} photo={openedPhoto} personaName={name}
          onClose={() => setOpenedPhoto(null)}
          onSaved={(saved) => { replacePhoto(saved); setOpenedPhoto(null); }}
          onDelete={handleAskDelete} />
      )}
      {deletingPhoto && (
        <ConfirmDialog
          title="사진을 삭제할까요?"
          message="사진과 사진 이야기가 앨범에서 지워지고, 되돌릴 수 없어요."
          confirmLabel="삭제 확인"
          isDanger
          isBusy={isDeleting}
          error={deleteError}
          onCancel={() => setDeletingPhoto(null)}
          onConfirm={handleDelete}
        />
      )}
    </main>
  );
}
