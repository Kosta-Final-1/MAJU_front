import apiClient from "../apiClient.js";

const roomPath = (roomId) => `/chat-rooms/${encodeURIComponent(roomId)}`;
const messagePath = (roomId, messageId) =>
  `${roomPath(roomId)}/messages/${encodeURIComponent(messageId)}`;

// 기존 Axios 인증·세션 만료 처리를 그대로 사용하는 채팅 전용 요청 함수다.
export const getPersonas = async (signal) => {
  const { data } = await apiClient.get("/personas", { signal });
  return data;
};

export const enterChatRoom = async (personaId, signal) => {
  const { data } = await apiClient.post(
    `/personas/${encodeURIComponent(personaId)}/chat-rooms`, {}, { signal },
  );
  return data;
};

export const loadChatRoom = async (roomId, signal) => {
  const [room, messages] = await Promise.all([
    apiClient.get(roomPath(roomId), { signal }),
    apiClient.get(`${roomPath(roomId)}/messages`, { signal, params: { size: 40 } }),
  ]);
  return { room: room.data, ...messages.data };
};

export const loadOlderMessages = async (roomId, cursor, signal) => {
  const { data } = await apiClient.get(`${roomPath(roomId)}/messages`, {
    signal, params: { cursor, size: 40 },
  });
  return data;
};

export const sendChatMessage = async (roomId, body, signal) => {
  const { data } = await apiClient.post(`${roomPath(roomId)}/messages`, body, { signal });
  return data;
};

export const getChatMessage = async (roomId, messageId, signal) => {
  const { data } = await apiClient.get(messagePath(roomId, messageId), { signal });
  return data;
};

export const searchMessages = async (roomId, keyword, cursor, signal) => {
  const { data } = await apiClient.get(`${roomPath(roomId)}/messages/search`, {
    signal, params: { keyword, cursor, size: 20 },
  });
  return data;
};

export const getMessageContext = async (roomId, messageId, signal) => {
  const { data } = await apiClient.get(`${messagePath(roomId, messageId)}/context`, {
    signal, params: { before: 10, after: 10 },
  });
  return data;
};

export const createCandidates = async (roomId, messageId, feedback, signal) => {
  const path = `${messagePath(roomId, messageId)}/${feedback ? "feedback" : "regenerate"}`;
  const { data } = await apiClient.post(path, {
    candidateCount: 1, ...(feedback ? { feedback } : {}),
  }, { signal });
  return data;
};

export const selectCandidate = async (roomId, messageId, candidateId, signal) => {
  const { data } = await apiClient.patch(`${messagePath(roomId, messageId)}/selection`, {
    candidateId,
    ...(candidateId ? { selectionReason: "이 답장이 더 자연스러워요." } : {}),
  }, { signal });
  return data;
};

// 대화방 배경을 바꾼다. 채팅 API라 사진 번호를 문자열로 보내고, null이면 기본 배경으로 돌아간다.
export const changeRoomBackground = async (roomId, imageId) => {
  await apiClient.put(`${roomPath(roomId)}/background`, {
    imageId: imageId == null ? null : String(imageId),
  });
};
