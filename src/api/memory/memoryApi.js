import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";

/** 페르소나에 붙은 기억일 목록을 받는다. 초안 페르소나도 조회할 수 있다. */
export async function getPersonaMemories(personaId, signal) {
  const { data } = await apiClient.get(`/memories/personas/${personaId}`, { signal });
  return Array.isArray(data) ? data : [];
}

/** 페르소나에 기억일 하나를 저장한다. */
export async function createPersonaMemory(personaId, body) {
  const { data } = await apiClient.post(`/memories/personas/${personaId}`, body);
  return data;
}

/** 나의 날(내 기억일) 목록을 받는다. */
export async function getMyMemories(signal) {
  const { data } = await apiClient.get("/memories/me", { signal });
  return Array.isArray(data) ? data : [];
}

/** 나의 날 하나를 저장한다. body.personaId가 null이면 모든 페르소나가 챙긴다. */
export async function createMyMemory(body) {
  const { data } = await apiClient.post("/memories/me", body);
  return data;
}

/** 기억일 하나의 자세한 내용(이야기, 칸별 날짜)을 받는다. */
export async function getMemory(memoryId, signal) {
  const { data } = await apiClient.get(`/memories/${memoryId}`, { signal });
  return data;
}

/** 기억일 하나를 통째로 고친다(PUT). 나의 날은 personaId(챙겨줄 페르소나)를 함께 보내고, 그 사람의 날은 보내지 않는다. */
export async function updateMemory(memoryId, body) {
  const { data } = await apiClient.put(`/memories/${memoryId}`, body);
  return data;
}

/** 기억일 하나를 지운다. */
export async function deleteMemory(memoryId) {
  await apiClient.delete(`/memories/${memoryId}`);
}

/**
 * 기억일 요청이 실패했을 때 보여줄 문구를 돌려준다.
 * 400은 서버가 "존재하지 않는 날짜입니다."처럼 이유를 message로 주므로 그대로 보여준다.
 */
export function memoryErrorMessage(error) {
  if (!isAxiosError(error)) return "저장하지 못했어요. 다시 시도해 주세요.";
  switch (error.response?.status) {
    case 400:
      return error.response.data?.message ?? "입력 내용을 확인해 주세요.";
    case 404:
      return "기억일이나 페르소나를 찾을 수 없어요. 이미 지워졌을 수 있어요.";
    default:
      return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
  }
}
