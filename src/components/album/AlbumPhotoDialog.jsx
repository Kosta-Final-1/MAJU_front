import { useEffect, useRef, useState } from "react";
import { updateAlbumCaption } from "../../api/persona/albumApi.js";
import { andParticle } from "../../utils/persona/koreanParticle.js";
import AlbumPhoto from "./AlbumPhoto.jsx";
import styles from "./Album.module.css";

const MAX_CAPTION = 255;

/**
 * 앨범 사진 크게 보기(Pop10)와 사진에 기억 남기기(Pop11). 사진 이야기를 고쳐 저장하고, 지우기는 onDelete로 넘긴다.
 * 저장하면 바뀐 사진 값을 onSaved로 넘긴다.
 */
export default function AlbumPhotoDialog({ personaId, photo, personaName, onClose, onSaved, onDelete }) {
  const dialogRef = useRef(null);
  const [caption, setCaption] = useState(photo.caption ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const isChanged = caption.trim() !== (photo.caption ?? "");

  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => { dialog.close(); previousFocus?.focus(); };
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    if (isSaving || !isChanged) return;
    setIsSaving(true);
    setError("");
    try {
      onSaved(await updateAlbumCaption(personaId, photo.imageId, caption.trim()));
    } catch {
      setError("사진 이야기를 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="album-photo-title"
      onCancel={(event) => { event.preventDefault(); if (!isSaving) onClose(); }}>
      <div className={styles.dialogTop}>
        <h2 id="album-photo-title">추억 사진</h2>
        <button type="button" className={styles.close} onClick={onClose} disabled={isSaving}>닫기</button>
      </div>
      <AlbumPhoto imageId={photo.imageId} alt="크게 본 추억 사진" className={styles.large} />
      <form className={styles.captionForm} onSubmit={handleSave}>
        <label className={styles.captionLabel}>
          사진 이야기
          <textarea value={caption} maxLength={MAX_CAPTION} rows={3} disabled={isSaving}
            placeholder={`언제, 어디서, ${personaName}${andParticle(personaName)} 어떤 순간이었는지 적어 주세요. 대화할 때 참고해요.`}
            onChange={(event) => setCaption(event.target.value)} />
        </label>
        <small className={styles.counter}>{caption.length}/{MAX_CAPTION}</small>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.delete} onClick={() => onDelete(photo)} disabled={isSaving}>
            사진 삭제
          </button>
          <button type="submit" className={styles.save} disabled={isSaving || !isChanged}>
            {isSaving ? "저장 중…" : "이야기 저장"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
