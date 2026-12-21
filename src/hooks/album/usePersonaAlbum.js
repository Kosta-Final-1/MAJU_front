import { useEffect, useState } from "react";
import { getAlbumPhotos } from "../../api/persona/albumApi.js";

/**
 * 페르소나의 추억 앨범 사진 목록을 불러온다. photos가 null이면 불러오는 중이다.
 * 사진을 넣거나 고치면 setPhotos로 목록을 바로 바꾸고, retry()는 실패했을 때 다시 받는다.
 */
export default function usePersonaAlbum(personaId) {
  const [photos, setPhotos] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (personaId == null) return undefined;
    const controller = new AbortController();
    getAlbumPhotos(personaId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setPhotos(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });
    return () => controller.abort();
  }, [personaId, attempt]);

  const retry = () => {
    setHasError(false);
    setAttempt((value) => value + 1);
  };
  return { photos, hasError, retry, setPhotos };
}
