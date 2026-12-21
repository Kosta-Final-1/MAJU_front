import { isAxiosError } from "axios";

// 큰 채팅 ID는 숫자로 변환하지 않고 문자열로 유지한다.
export const isChatId = (value) => typeof value === "string" && /^[1-9]\d*$/.test(value) &&
  (value.length < 19 || (value.length === 19 && value <= "9223372036854775807"));

export const chatTime = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", hour: "numeric", minute: "2-digit",
  }).format(date);
};

export const chatDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric", weekday: "long",
  }).format(date);
};

export const chatError = (error) => {
  if (!isAxiosError(error)) return "요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.";
  const status = error.response?.status;
  if (status === 401) return "다시 로그인해 주세요.";
  if (status === 404) return "대상을 찾을 수 없거나 아직 연결되지 않은 기능이에요.";
  if (status === 409) return "지금은 처리할 수 없어요. 대화 상태를 다시 확인해 주세요.";
  if (status === 422 || status === 400) return "입력한 내용이나 선택한 항목을 확인해 주세요.";
  return "연결이 원활하지 않아요. 입력한 내용은 유지돼요. 다시 시도해 주세요.";
};

export const normalizeMessage = (message) => ({
  ...message,
  messageId: String(message.messageId),
  candidates: message.candidates ?? [],
});
