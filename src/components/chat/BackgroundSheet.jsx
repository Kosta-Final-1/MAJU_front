import { useId, useRef, useState } from "react";
import { changeRoomBackground } from "../../api/chat/chatApi.js";
import { IMAGE_ACCEPT, imageErrorMessage, imageFileError, uploadImage } from "../../api/image/imageApi.js";
import { rememberImageFile } from "../../hooks/image/useImageUrl.js";
import ChatSheet from "./ChatSheet.jsx";
import styles from "./FeedbackSheet.module.css";
import sheetStyles from "./BackgroundSheet.module.css";

/**
 * 대화방 배경 바꾸기 바텀 시트다. 사진을 고르면 올린 뒤 이 방의 배경으로 연결하고,
 * "기본 배경으로"는 연결을 지운다. 바뀐 배경 번호(null이면 기본)를 onChanged로 넘긴다.
 */
export default function BackgroundSheet({ roomId, hasBackground, onClose, onChanged }) {
  const inputId = useId();
  const sheetRef = useRef(null);
  // 창이 내려가는 동안 버튼이 늘거나 줄지 않게 열 때의 값을 쓴다.
  const [canReset] = useState(hasBackground);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  // 두 번 눌러도 한 번만 바꾸도록 즉시 바뀌는 ref로 막는다.
  const savingRef = useRef(false);

  // 사진을 올리는 일(있으면)과 방에 연결하는 일을 차례로 한다.
  const save = async (getImageId) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    setError("");
    try {
      const imageId = await getImageId();
      await changeRoomBackground(roomId, imageId);
      onChanged(imageId);
      sheetRef.current?.close();
    } catch (saveError) {
      setError(imageErrorMessage(saveError));
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const fileError = imageFileError(file);
    if (fileError) {
      setError(fileError);
      return;
    }
    save(async () => {
      const uploaded = await uploadImage(file);
      rememberImageFile(uploaded.id, uploaded.file);
      return uploaded.id;
    });
  };

  return (
    <ChatSheet ref={sheetRef} titleId="background-title" isLocked={isSaving} onClose={onClose}
      head={<h2 id="background-title">대화방 배경 바꾸기</h2>}>
      <div className={styles.body}>
        <div className={sheetStyles.choices}>
          <label htmlFor={inputId} className={isSaving ? sheetStyles.choiceBusy : sheetStyles.choice}>
            {isSaving ? "바꾸는 중…" : "사진으로 바꾸기 (JPG·PNG)"}
          </label>
          <input id={inputId} type="file" accept={IMAGE_ACCEPT} className={sheetStyles.input}
            onChange={handleFile} disabled={isSaving} />
          {canReset && (
            <button type="button" className={sheetStyles.choice} disabled={isSaving}
              onClick={() => save(async () => null)}>기본 배경으로</button>
          )}
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </div>
      <div className={styles.foot}>
        <div className={styles.actions}>
          <button type="button" disabled={isSaving} onClick={() => sheetRef.current.close()}>닫기</button>
        </div>
        <p className={styles.note}>배경은 이 대화방에만 적용돼요.</p>
      </div>
    </ChatSheet>
  );
}
