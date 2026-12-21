import { useEffect, useState } from "react";
import { getImageBlob } from "../../api/image/imageApi.js";

// 같은 사진을 여러 화면에서 보여줘도 한 번만 받도록 사진 번호별로 브라우저 안 주소를 모아 둔다.
const urlCache = new Map();

// 사진 번호의 브라우저 안 주소를 받아 온다. 실패하면 다음에 다시 시도하도록 기억을 지운다.
const loadImageUrl = (imageId) => {
  const key = String(imageId);
  if (!urlCache.has(key)) {
    const request = getImageBlob(key)
      .then((blob) => URL.createObjectURL(blob))
      .catch((error) => {
        urlCache.delete(key);
        throw error;
      });
    urlCache.set(key, request);
  }
  return urlCache.get(key);
};

/** 방금 올린 사진은 고른 파일로 바로 주소를 만들어 둔다. 서버에서 다시 받지 않아도 된다. */
export const rememberImageFile = (imageId, file) => {
  urlCache.set(String(imageId), Promise.resolve(URL.createObjectURL(file)));
};

/**
 * 사진 번호(imageId)로 보여줄 주소를 돌려준다. 번호가 없거나 받는 중·실패면 null이다.
 * 미리보기 화면처럼 이미 주소(fallbackSrc)가 있으면 그것을 쓴다.
 */
export default function useImageUrl(imageId, fallbackSrc = null) {
  const [loaded, setLoaded] = useState({ imageId: null, url: null });

  useEffect(() => {
    if (imageId == null) return undefined;
    let isActive = true;
    loadImageUrl(imageId)
      .then((url) => {
        if (isActive) setLoaded({ imageId, url });
      })
      .catch(() => {
        // 사진을 못 받으면 이름 첫 글자를 그대로 보여준다.
      });
    return () => {
      isActive = false;
    };
  }, [imageId]);

  if (fallbackSrc) return fallbackSrc;
  return imageId != null && loaded.imageId === imageId ? loaded.url : null;
}
