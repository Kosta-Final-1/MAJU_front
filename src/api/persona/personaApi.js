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
  if (isPersonaLimitError(error)) {
    return "만들 수 있는 페르소나 수를 모두 썼어요. 구독 관리에서 이용 중인 상품을 확인해 주세요.";
  }
  switch (error.response?.status) {
    case 400:
      return "입력 내용을 확인해 주세요.";
    case 404:
      return "페르소나를 찾을 수 없어요.";
    default:
      return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
  }
}

/** 구독 상태에 따른 페르소나 한도(무료 3개·구독 5개)를 넘었는지. 생성(POST /personas)과 저장 완료(activate)에서 409로 온다. */
export function isPersonaLimitError(error) {
  return isAxiosError(error) && error.response?.data?.code === "PERSONA_LIMIT_EXCEEDED";
}

/** 마이 설정에서 내 페르소나 개수를 보여준다. 응답이 이상하면 null. */
export async function getPersonaCount(signal) {
  const { data } = await apiClient.get("/personas/count", { signal });
  return Number.isSafeInteger(data?.count) && data.count >= 0 ? data.count : null;
}

// 예시 대화는 AI가 만들어서 기본 제한 시간(10초)보다 오래 걸릴 수 있다.
const PREVIEW_TIMEOUT_MS = 60000;
const HTTP_SERVICE_UNAVAILABLE = 503;

/**
 * 초안으로 AI 예시 대화를 만든다. "다시 생성"도 같은 요청을 다시 보낸다. 응답의 messages만 쓴다.
 * feedback(말풍선에 남긴 의견)이 있으면 함께 보낸다. 서버는 의견을 반영해 초안의 성격·말투·호칭·배경도 고쳐 저장한다.
 */
export async function previewDraftPersona(personaId, signal, feedback = "", analysisJobId = null) {
  // null이면 axios가 form 형식 Content-Type을 붙여 서버가 415를 돌려준다. 빈 객체로 JSON을 보낸다.
  const body = {
    ...(analysisJobId && { analysisJobId }),
    ...(feedback && { feedback }),
  };
  const { data } = await apiClient.post(`/personas/drafts/${personaId}/preview`, body, {
    signal,
    timeout: PREVIEW_TIMEOUT_MS,
  });
  return Array.isArray(data?.messages) ? data.messages : [];
}

/** 초안을 최종 저장해서 대화할 수 있는 페르소나로 바꾼다. */
export async function activateDraftPersona(personaId) {
  const { data } = await apiClient.post(`/personas/drafts/${personaId}/activate`);
  return data;
}

/** 예시 대화를 못 만들었을 때 문구다. AI 서버 문제(503)와 시간 초과는 다시 시도하라고 안내한다. */
export function previewErrorMessage(error) {
  const isTimeout = isAxiosError(error) && error.code === "ECONNABORTED";
  if (isTimeout || (isAxiosError(error) && error.response?.status === HTTP_SERVICE_UNAVAILABLE)) {
    return "예시 대화를 만들지 못했어요. 잠시 후 다시 시도해 주세요.";
  }
  return personaErrorMessage(error);
}

/** 완성된(ACTIVE) 페르소나 하나를 받는다. 초안은 404다. */
export async function getPersona(personaId, signal) {
  const { data } = await apiClient.get(`/personas/${personaId}`, { signal });
  return data;
}

/** 만들다 만 초안 목록을 받는다. 최근에 고친 것이 앞에 온다. */
export async function getDraftPersonas(signal) {
  const { data } = await apiClient.get("/personas/drafts", { signal });
  return Array.isArray(data) ? data : [];
}

/** 완성된 페르소나의 일부 칸을 고친다. 보내지 않은(null) 칸은 바뀌지 않는다. 비울 수 있는 칸은 ""로 비운다. */
export async function updatePersona(personaId, body) {
  const { data } = await apiClient.patch(`/personas/${personaId}`, body);
  return data;
}

/** 완성된 페르소나를 지운다. */
export async function deletePersona(personaId) {
  await apiClient.delete(`/personas/${personaId}`);
}

/** 페르소나 프로필 사진을 바꾼다. 초안과 완성한 페르소나 모두 쓴다. imageId가 null이면 사진을 지운다. */
export async function changePersonaImage(personaId, imageId) {
  await apiClient.put(`/personas/${personaId}/image`, { imageId });
}
