import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";

// 서버가 받는 사진 형식과 크기다. 올리기 전에 먼저 걸러서 기다리지 않고 바로 안내한다.
export const IMAGE_ACCEPT = "image/jpeg,image/png";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png"];

/** 올리기 전에 형식·크기를 검사한다. 문제가 있으면 안내 문구, 없으면 빈 글자다. */
export function imageFileError(file) {
  if (!IMAGE_TYPES.includes(file.type)) return "JPG나 PNG 사진만 올릴 수 있어요.";
  if (file.size > MAX_IMAGE_BYTES) return "사진은 5MB까지 올릴 수 있어요.";
  return "";
}

/** 사진 한 장을 올리고 서버가 정한 사진 번호(id)를 돌려준다. 서버는 "file" 이름으로 받는다. */
export async function uploadImage(file) {
  const form = new FormData();
  form.append("file", file);
  const { data } = await apiClient.post("/images", form, { timeout: 30000 });
  return data.id;
}

/**
 * 내 사진을 받는다. 로그인 토큰이 있어야 해서 <img src>에 주소를 바로 넣을 수 없고,
 * 이렇게 받은 Blob으로 브라우저 안 주소(object URL)를 만들어 보여준다.
 */
export async function getImageBlob(imageId, signal) {
  const { data } = await apiClient.get(`/images/${encodeURIComponent(imageId)}`, {
    signal,
    responseType: "blob",
  });
  return data;
}

/** 사진 올리기 실패를 화면 문구로 바꾼다. */
export function imageErrorMessage(error) {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 400) return "JPG나 PNG 사진인지 확인해 주세요.";
  if (status === 413) return "사진은 5MB까지 올릴 수 있어요.";
  if (status === 404) return "사진을 찾지 못했어요. 다시 골라 주세요.";
  return "사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.";
}
