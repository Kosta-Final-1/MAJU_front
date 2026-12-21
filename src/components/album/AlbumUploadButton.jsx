import { useId, useRef, useState } from "react";
import { addAlbumPhoto } from "../../api/persona/albumApi.js";
import { IMAGE_ACCEPT, imageErrorMessage, imageFileError, uploadImage } from "../../api/image/imageApi.js";
import { rememberImageFile } from "../../hooks/image/useImageUrl.js";
import styles from "./Album.module.css";

// 한 번에 고를 수 있는 사진 수다. 하나씩 차례로 올린다.
const MAX_FILES = 10;

/**
 * "+ 사진 추가" 버튼. 여러 장을 고르면 한 장씩 올려서 앨범에 넣고, 넣을 때마다 onAdded(사진)를 부른다.
 * 실패한 사진은 건너뛰고 끝나면 몇 장이 안 됐는지 알려 준다.
 */
export default function AlbumUploadButton({ personaId, onAdded }) {
  const inputId = useId();
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const uploadingRef = useRef(false);

  const handleChange = async (event) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0 || uploadingRef.current) return;
    const picked = files.slice(0, MAX_FILES);
    uploadingRef.current = true;
    setError("");
    let failed = 0;
    let lastError = "";
    for (const [index, file] of picked.entries()) {
      setProgress({ done: index, total: picked.length });
      const fileError = imageFileError(file);
      if (fileError) {
        failed += 1;
        lastError = fileError;
        continue;
      }
      try {
        const uploaded = await uploadImage(file);
        rememberImageFile(uploaded.id, uploaded.file);
        onAdded(await addAlbumPhoto(personaId, uploaded.id));
      } catch (uploadError) {
        failed += 1;
        lastError = imageErrorMessage(uploadError);
      }
    }
    const skipped = files.length - picked.length;
    const messages = [];
    if (failed > 0) messages.push(`${failed}장을 넣지 못했어요. ${lastError}`);
    if (skipped > 0) messages.push(`한 번에 ${MAX_FILES}장까지 넣을 수 있어서 ${skipped}장은 빼었어요.`);
    setError(messages.join(" "));
    setProgress(null);
    uploadingRef.current = false;
  };

  const isUploading = progress !== null;
  return (
    <div className={styles.upload}>
      <label htmlFor={inputId} className={isUploading ? styles.addBusy : styles.add}>
        {isUploading ? `올리는 중… (${progress.done + 1}/${progress.total})` : "+ 사진 추가"}
      </label>
      <input id={inputId} type="file" accept={IMAGE_ACCEPT} multiple className={styles.input}
        onChange={handleChange} disabled={isUploading} />
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </div>
  );
}
