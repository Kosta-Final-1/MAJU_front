import { useId, useRef, useState } from "react";
import { IMAGE_ACCEPT, imageErrorMessage, imageFileError, uploadImage } from "../../api/image/imageApi.js";
import { rememberImageFile } from "../../hooks/image/useImageUrl.js";
import PersonaPortrait from "./PersonaPortrait.jsx";
import defaultLook from "./PhotoPicker.module.css";

/**
 * 동그란 사진 고르기. 사진을 고르면 바로 서버에 올리고 받은 사진 번호를 onChange로 넘긴다.
 * look은 같은 이름의 클래스를 가진 다른 모양(CSS 모듈)이고, empty는 사진이 없을 때 원 안에 둘 그림이다.
 * 페르소나에 연결하는 일(언제 저장할지)은 부르는 화면이 정한다. "사진 지우기"는 onChange(null)이다.
 */
export default function PhotoPicker({ imageId, name, label = "사진 등록", onChange, disabled = false, look: styles = defaultLook, empty }) {
  const inputId = useId();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  // 두 번 골라도 한 번씩만 올리도록 즉시 바뀌는 ref로 막는다.
  const uploadingRef = useRef(false);

  const handleChange = async (event) => {
    const file = event.target.files?.[0];
    // 같은 사진을 다시 골라도 change가 일어나도록 비운다.
    event.target.value = "";
    if (!file || uploadingRef.current) return;
    const fileError = imageFileError(file);
    if (fileError) {
      setError(fileError);
      return;
    }
    uploadingRef.current = true;
    setIsUploading(true);
    setError("");
    try {
      const uploaded = await uploadImage(file);
      rememberImageFile(uploaded.id, uploaded.file);
      onChange(uploaded.id);
    } catch (uploadError) {
      setError(imageErrorMessage(uploadError));
    } finally {
      uploadingRef.current = false;
      setIsUploading(false);
    }
  };

  const isBlocked = disabled || isUploading;
  return (
    <div className={styles.picker}>
      <label htmlFor={inputId} data-slide-photo className={isBlocked ? styles.circleBusy : styles.circle}>
        {/* 사진이 없으면 이름 첫 글자를 보여준다. 이름을 아직 안 적었을 때만 카메라 표시다. */}
        {empty && imageId == null ? (
          empty
        ) : imageId != null || name?.trim() ? (
          <PersonaPortrait imageId={imageId} name={(name ?? "").trim()} />
        ) : (
          <span className={styles.camera} aria-hidden="true">
            📷
          </span>
        )}
        <span className={styles.label}>{isUploading ? "올리는 중…" : imageId != null ? "사진 변경" : label}</span>
      </label>
      <input
        id={inputId}
        type="file"
        accept={IMAGE_ACCEPT}
        className={styles.input}
        onChange={handleChange}
        disabled={isBlocked}
      />
      {imageId != null && (
        <button type="button" className={styles.remove} onClick={() => onChange(null)} disabled={isBlocked}>
          사진 지우기
        </button>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
