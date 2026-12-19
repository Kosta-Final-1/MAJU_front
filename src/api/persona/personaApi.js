import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";

/** 만들기 화면 첫 진입에서 관계·성격·말투 칩 목록을 한 번에 받는다. */
export async function getPersonaCategories(signal) {
  const { data } = await apiClient.get("/persona-categories", { signal });

  return data;
}

/** 기본정보로 초안을 만든다. 응답에 personaId가 없으면 화면을 옮기기 전에 여기서 멈춘다. */
export async function createPersona(body) {
  const { data } = await apiClient.post("/personas", body);
  if (!Number.isInteger(data?.personaId)) throw new Error("Invalid persona create response");
  return data;
}

/** 새로고침하거나 이전 단계로 돌아왔을 때 저장된 초안으로 폼을 다시 채운다. */
export async function getDraftPersona(personaId, signal) {
  const { data } = await apiClient.get(`/personas/drafts/${personaId}`, {
    signal,
  });

  return data;
}

/** 초안 수정은 바뀐 칸만이 아니라 폼 전체를 보낸다.*/
export async function updateDraftPersona(personaId, body) {
  const { data } = await apiClient.patch(`/personas/drafts/${personaId}`, body);

  return data;
}

/**
 * 페르소나 요청이 실패했을 때 화면에 보여줄 문구를 돌려준다. useSaveBasicInfo와 useDraftPersona의 실패 처리에서 쓴다.
 * axios 에러가 아니면(응답 모양이 이상해서 직접 던진 에러) 저장 실패 문구를 보여준다.
 * 서버가 꺼져 있으면 response가 없어서 ?.로 읽고 기본 문구로 보낸다.
 * 401은 인터셉터가 먼저 세션 만료 화면으로 보내서 여기서 다루지 않는다.
 */
export function personaErrorMessage(error) {
  if (!isAxiosError(error)) return "저장하지 못했어요. 다시 시도해 주세요.";
  switch (error.response?.status) {
    case 400:
      return "입력 내용을 확인해 주세요.";
    case 404:
      return "페르소나를 찾을 수 없어요.";
    default:
      return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
  }
}

/** 마이 설정에서 내 페르소나 개수를 보여준다. 응답이 이상하면 null. */
export async function getPersonaCount(signal) {
  const { data } = await apiClient.get("/personas/count", { signal });
  return Number.isSafeInteger(data?.count) && data.count >= 0 ? data.count : null;
}
