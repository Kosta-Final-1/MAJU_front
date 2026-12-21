import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import usePersonaAlbum from "../../hooks/album/usePersonaAlbum.js";
import AlbumPhoto from "./AlbumPhoto.jsx";
import styles from "../chat/FeedbackSheet.module.css";
import albumStyles from "./Album.module.css";

/**
 * 대화방 "+" → 추억 앨범 사진 보내기 시트. 사진을 누르면 그 사진 번호를 onPick으로 넘긴다.
 * 앨범이 비었으면 설정 › 추억 앨범으로 가는 길을 보여준다.
 */
export default function AlbumPickSheet({ personaId, personaName, onClose, onPick }) {
  const dialogRef = useRef(null);
  const { photos, hasError, retry } = usePersonaAlbum(personaId);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => { dialog.close(); previousFocus?.focus(); };
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="album-pick-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className={styles.handle} aria-hidden="true" />
      <h2 id="album-pick-title">추억 앨범 사진 보내기</h2>
      {hasError ? (
        <p className={albumStyles.sheetEmpty} role="alert">
          앨범을 불러오지 못했어요. <button type="button" onClick={retry}>다시 시도</button>
        </p>
      ) : !photos ? (
        <p className={albumStyles.sheetEmpty} role="status">앨범을 불러오는 중이에요.</p>
      ) : photos.length === 0 ? (
        <p className={albumStyles.sheetEmpty}>아직 {personaName}의 추억 앨범에 사진이 없어요.</p>
      ) : (
        <ul className={albumStyles.sheetGrid}>
          {photos.map((photo) => (
            <li key={photo.imageId}>
              <button type="button" className={albumStyles.gridItem} onClick={() => onPick(String(photo.imageId))}
                aria-label={photo.caption ? `보내기: ${photo.caption}` : "이 사진 보내기"}>
                <AlbumPhoto imageId={photo.imageId} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Link to={`/personas/${personaId}/settings/album`} className={albumStyles.sheetLink}>
        추억 앨범에 사진 넣기
      </Link>
      <div className={styles.actions}>
        <button type="button" onClick={onClose}>닫기</button>
      </div>
    </dialog>
  );
}
