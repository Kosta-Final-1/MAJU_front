import useImageUrl from "../../hooks/image/useImageUrl.js";
import styles from "./Album.module.css";

/** 앨범 사진 한 장을 그린다. 받는 중이거나 못 받으면 회색 칸에 "사진"을 보여준다. */
export default function AlbumPhoto({ imageId, alt = "", className = "" }) {
  const url = useImageUrl(imageId);
  return url ? (
    <img src={url} alt={alt} className={`${styles.photo} ${className}`} />
  ) : (
    <span className={`${styles.photoEmpty} ${className}`} role="img" aria-label={alt || "사진"}>
      사진
    </span>
  );
}
