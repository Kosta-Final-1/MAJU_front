import { useState } from "react";
import { imageErrorMessage } from "../../api/image/imageApi.js";
import { changePersonaImage } from "../../api/persona/personaApi.js";

/**
 * 완성한 페르소나의 프로필 사진을 고르는 즉시 연결한다. 설정 › 기본 정보에서 쓴다.
 * savedImageId는 불러온 페르소나의 사진 번호다. 바꾸기 전에는 그것을 보여준다.
 */
export default function usePersonaPhoto(personaId, savedImageId) {
  // undefined면 아직 바꾸지 않은 것이라 불러온 값을 보여준다. null은 "사진 지우기"다.
  const [changedId, setChangedId] = useState(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const imageId = changedId === undefined ? (savedImageId ?? null) : changedId;

  const change = async (nextId) => {
    setIsSaving(true);
    setError("");
    try {
      await changePersonaImage(personaId, nextId);
      setChangedId(nextId);
    } catch (saveError) {
      setError(imageErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  return { imageId, isSaving, error, change };
}
