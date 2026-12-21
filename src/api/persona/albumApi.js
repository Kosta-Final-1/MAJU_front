import apiClient from "../apiClient.js";

// 추억 앨범 API. 페르소나 API라 번호는 숫자다. 사진 파일은 먼저 POST /images로 올리고 받은 번호를 넣는다.
const albumUrl = (personaId) => `/personas/${encodeURIComponent(personaId)}/album-photos`;

/** 앨범 사진 목록(최근에 넣은 순). 한 장은 { imageId, caption, createdAt, updatedAt }이다. */
export async function getAlbumPhotos(personaId, signal) {
  const { data } = await apiClient.get(albumUrl(personaId), { signal });
  return data;
}

/** 올린 사진을 앨범에 넣는다. caption(사진 이야기)은 없어도 된다. */
export async function addAlbumPhoto(personaId, imageId, caption = null) {
  const { data } = await apiClient.post(albumUrl(personaId), { imageId: Number(imageId), caption });
  return data;
}

/** 사진 이야기를 바꾼다. 빈 글자면 이야기를 지운다. */
export async function updateAlbumCaption(personaId, imageId, caption) {
  const { data } = await apiClient.patch(`${albumUrl(personaId)}/${imageId}`, { caption });
  return data;
}

/** 앨범에서 사진을 지운다. */
export async function deleteAlbumPhoto(personaId, imageId) {
  await apiClient.delete(`${albumUrl(personaId)}/${imageId}`);
}
