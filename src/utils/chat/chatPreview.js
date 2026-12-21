// 개발 화면에만 사용하는 예시. 실제 API 실패를 이 데이터로 대체하지 않는다.
export const PREVIEW_PERSONAS = [
  { personaId: "20", name: "하루", relationshipDescription: "연인", status: "ACTIVE",
    image: "/img/haru_profile.png", background: "/img/haru_bench.webp", days: "D+12" },
  { personaId: "21", name: "레이", relationshipDescription: "친구", status: "ACTIVE",
    image: "/img/onboard_a.png", background: "/img/onboard_a.png", days: "D+8" },
  { personaId: "22", name: "할머니", relationshipDescription: "가족", status: "ACTIVE",
    image: "/img/onboard_b.png", background: "/img/onboard_b.png", days: "D+30" },
];

const TEXTS = [
  ["PERSONA", "1년 전 오늘, 우리 바다 갔었잖아. 기억나?"],
  ["USER", "당연하지! 그때 너 모래사장에서 넘어졌잖아 ㅋㅋ"],
  ["PERSONA", "아 그건 잊어줘…"],
  ["PERSONA", "근데 그날 노을 진짜 예뻤어. 올해도 바다 보러 갈래?"],
  ["USER", "좋아, 날 풀리면 꼭 가자"],
  ["PERSONA", "약속했다! 그때까지 같이 갈 곳 찾아둘게"],
];

// 각 미리보기 방에서만 변경된다. 서버 데이터나 브라우저 저장소에는 쓰지 않는다.
export const createPreviewGateway = (roomId) => {
  const persona = PREVIEW_PERSONAS.find((item) => item.personaId === roomId) ?? PREVIEW_PERSONAS[0];
  let messages = TEXTS.map(([senderType, content], index) => ({
    messageId: String(index + 1), chatRoomId: roomId, senderType, content,
    messageType: "TEXT", sent: true, feedbackApplied: false, candidates: [],
    createdAt: `2026-11-27T21:0${index}:00+09:00`,
    ...(index === 0 ? { memoryTitle: "함께 갔던 바다", memoryDate: "2024년 여름" } : {}),
  }));
  let nextId = 100;
  const originals = new Map(messages.map((item) => [item.messageId, item.content]));
  return {
    loadChatRoom: async () => ({
      room: { chatRoomId: roomId, persona, status: "ACTIVE" },
      items: messages, hasMore: false, nextCursor: null,
    }),
    sendChatMessage: async (_roomId, body) => {
      const createdAt = new Date().toISOString();
      const userMessage = {
        messageId: String(nextId++), content: body.content, senderType: "USER", createdAt,
        messageType: "TEXT", sent: true, candidates: [],
      };
      const assistantMessage = {
        ...userMessage, messageId: String(nextId++), senderType: "PERSONA",
        content: "[미리보기 답장] 네 이야기를 듣고 있어. 조금 더 들려줄래?",
      };
      originals.set(assistantMessage.messageId, assistantMessage.content);
      messages = [...messages, userMessage, assistantMessage];
      return { userMessage, assistantMessage };
    },
    createCandidates: async (_roomId, messageId, feedback) => {
      const candidate = {
        candidateId: String(nextId++), originalMessageId: messageId,
        content: feedback
          ? "[미리보기 수정 후보] 네가 기억하는 그날은 어땠어? 천천히 들려줘."
          : "[미리보기 새 후보] 좋아. 다음에는 우리 조금 더 오래 바다를 바라보자.",
      };
      messages = messages.map((m) => m.messageId === messageId
        ? { ...m, candidates: [...m.candidates, candidate] } : m);
      return { originalMessageId: messageId, candidates: [candidate] };
    },
    selectCandidate: async (_roomId, messageId, candidateId) => {
      const original = messages.find((m) => m.messageId === messageId);
      const content = candidateId
        ? original.candidates.find((c) => c.candidateId === candidateId).content
        : originals.get(messageId);
      const result = { messageId, content, selectedCandidateId: candidateId, feedbackApplied: !!candidateId };
      messages = messages.map((m) => m.messageId === messageId ? { ...m, ...result } : m);
      return result;
    },
    searchMessages: async (_roomId, keyword) => ({
      items: messages.filter((m) => m.content.includes(keyword)), hasMore: false, nextCursor: null,
    }),
    getMessageContext: async (_roomId, messageId) => ({
      anchorMessageId: messageId, items: messages, hasBefore: false, hasAfter: false,
    }),
  };
};
