import { useRef, useState } from "react";
import usePersonaAlbum from "../../hooks/album/usePersonaAlbum.js";
import ChatIcon from "../chat/ChatIcon.jsx";
import ChatSheet from "../chat/ChatSheet.jsx";
import SlideLink from "../common/SlideLink.jsx";
import AlbumPhoto from "./AlbumPhoto.jsx";
import styles from "./AlbumPickSheet.module.css";

/**
 * 대화방 "+" → 추억 앨범 사진 보내기 창. 사진을 한 장 고르고 "전송"을 누르면
 * 사진 번호와 고른 사진(움직임에 쓸 요소)을 onPick으로 넘긴다.
 */
export default function AlbumPickSheet({ personaId, personaName, onClose, onPick }) {
  const { photos, hasError, retry } = usePersonaAlbum(personaId);
  const sheetRef = useRef(null);
  const [picked, setPicked] = useState(null); // { imageId, element }

  const handlePick = (imageId, element) => setPicked(picked?.imageId === imageId ? null : { imageId, element });
  const handleSend = () => {
    onPick(picked.imageId, picked.element);
    sheetRef.current.close();
  };

  return (
    <ChatSheet ref={sheetRef} kind="album" titleId="album-pick-title" onClose={onClose} head={
      <div className={styles.head}>
        <button type="button" className={styles.close} aria-label="닫기" onClick={() => sheetRef.current.close()}>
          <ChatIcon name="close" size={18} />
        </button>
        <h2 id="album-pick-title">추억 앨범{photos?.length > 0 && <small>{photos.length}</small>}</h2>
        <button type="button" className={styles.send} disabled={!picked} onClick={handleSend}>전송</button>
      </div>
    }>
      <div className={styles.body}>
        <div className={styles.grid}>
          <SlideLink to={`/personas/${personaId}/settings/album`} className={styles.add}>
            <ChatIcon name="plus" size={24} />사진 넣기
          </SlideLink>
          {hasError ? (
            <p className={styles.none} role="alert">앨범을 불러오지 못했어요.<br />
              <button type="button" onClick={retry}>다시 시도</button></p>
          ) : !photos ? (
            <p className={styles.none} role="status">앨범을 불러오는 중이에요.</p>
          ) : photos.length === 0 ? (
            <p className={styles.none}>아직 {personaName}의 추억 앨범에<br />사진이 없어요.</p>
          ) : photos.map((photo, index) => {
            const imageId = String(photo.imageId);
            return (
              <button key={imageId} type="button" className={styles.item} aria-pressed={picked?.imageId === imageId}
                aria-label={photo.caption ? `사진 고르기: ${photo.caption}` : `사진 ${index + 1} 고르기`}
                onClick={(event) => handlePick(imageId, event.currentTarget.firstElementChild)}>
                <span className={styles.frame}><AlbumPhoto imageId={photo.imageId} /></span>
                <i><ChatIcon name="check" size={13} /></i>
              </button>
            );
          })}
        </div>
      </div>
    </ChatSheet>
  );
}
