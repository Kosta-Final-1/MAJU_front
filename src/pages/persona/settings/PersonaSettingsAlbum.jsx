import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deleteAlbumPhoto } from "../../../api/persona/albumApi.js";
import AlbumPhoto from "../../../components/album/AlbumPhoto.jsx";
import AlbumPhotoDialog from "../../../components/album/AlbumPhotoDialog.jsx";
import AlbumUploadButton from "../../../components/album/AlbumUploadButton.jsx";
import ConfirmDialog from "../../../components/common/ConfirmDialog.jsx";
import DraftLoadError from "../../../components/persona/DraftLoadError.jsx";
import SettingsHeader from "../../../components/persona/SettingsHeader.jsx";
import StatusMessage from "../../../components/persona/StatusMessage.jsx";
import StepFooter from "../../../components/persona/StepFooter.jsx";
import usePersonaAlbum from "../../../hooks/album/usePersonaAlbum.js";
import usePersonaName from "../../../hooks/persona/usePersonaName.js";
import { andParticle, subjectParticle } from "../../../utils/persona/koreanParticle.js";
import styles from "../PersonaBasicInfo.module.css";
import memoryStyles from "../../../components/memory/Memory.module.css";
import albumStyles from "../../../components/album/Album.module.css";

// 자세히 보기에서 쓰는 날짜 모양이다.
const addedDate = (createdAt) => new Date(createdAt).toLocaleDateString("ko-KR");

/** 앨범 사진 목록 자리다. 모아 보기(격자)와 자세히 보기(사진 이야기 함께)를 나눠 그린다. */
function AlbumList({ album, isDetail, name, onOpen }) {
  const { photos, hasError, retry } = album;
  if (hasError) {
    return <StatusMessage message="추억 앨범을 불러오지 못했어요." isError actionLabel="다시 시도" onAction={retry} />;
  }
  if (!photos) return <StatusMessage message="추억 앨범을 불러오는 중이에요." />;
  if (photos.length === 0) {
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
  if (!isDetail) {
    return (
      <ul className={albumStyles.grid}>
        {photos.map((photo) => (
          <li key={photo.imageId}>
            <button type="button" className={albumStyles.gridItem} onClick={() => onOpen(photo)}>
              <AlbumPhoto imageId={photo.imageId} alt={photo.caption ?? "추억 사진"} />
            </button>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={albumStyles.list}>
      {photos.map((photo) => (
        <li key={photo.imageId}>
          <button type="button" className={albumStyles.listItem} onClick={() => onOpen(photo)}>
            <AlbumPhoto imageId={photo.imageId} className={albumStyles.listThumb} />
            <span className={albumStyles.listText}>
              {photo.caption ? photo.caption : <span className={albumStyles.noCaption}>사진 이야기를 남겨 주세요</span>}
              <small>{addedDate(photo.createdAt)}</small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * 페르소나 설정 › 추억 앨범(P_Set_Album). 사진은 넣을 때마다 바로 저장되어 아래에는 "완료" 버튼만 둔다.
 * 사진을 누르면 크게 보기 팝업에서 사진 이야기를 고치거나 사진을 지운다.
 */
export default function PersonaSettingsAlbum() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { name: loadedName, source } = usePersonaName(personaId, true);
  const album = usePersonaAlbum(personaId);
  const [isDetail, setIsDetail] = useState(false);
  const [openedPhoto, setOpenedPhoto] = useState(null);
  const [deletingPhoto, setDeletingPhoto] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const name = loadedName ?? "그 사람";
  const settingsUrl = `/personas/${personaId}/settings`;
  const handleBack = () => navigate(settingsUrl, { replace: true });

  const replacePhoto = (saved) =>
    album.setPhotos((photos) => photos.map((photo) => (photo.imageId === saved.imageId ? saved : photo)));
  const handleAdded = (added) => album.setPhotos((photos) => [added, ...(photos ?? [])]);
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
    <main className={styles.page}>
      <SettingsHeader title="추억 앨범" onBack={handleBack} />
      <p className={memoryStyles.hint}>사진 이야기는 {name}{andParticle(name)} 대화할 때 참고해요.</p>
      {source.loadError ? (
        <DraftLoadError draft={source} />
      ) : (
        <form className={styles.form} onSubmit={(event) => { event.preventDefault(); handleBack(); }}>
          {album.photos?.length > 0 && (
            <div className={albumStyles.toolbar}>
              <span className={albumStyles.count}>사진 {album.photos.length}장</span>
              <div className={albumStyles.toggle} role="group" aria-label="보기 방식">
                <button type="button" aria-pressed={!isDetail} onClick={() => setIsDetail(false)}>모아 보기</button>
                <button type="button" aria-pressed={isDetail} onClick={() => setIsDetail(true)}>자세히 보기</button>
              </div>
            </div>
          )}
          <AlbumList album={album} isDetail={isDetail} name={name} onOpen={setOpenedPhoto} />
          {album.photos && <AlbumUploadButton personaId={personaId} onAdded={handleAdded} />}
          <StepFooter submitError="" isSubmitting={false} onBack={handleBack} backLabel="닫기" nextLabel="완료" />
        </form>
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
