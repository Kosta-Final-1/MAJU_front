// 서버가 받는 의견 글자 수 한도(PersonaPreviewRequest.feedback @Size(max = 1000))다.
export const PREVIEW_FEEDBACK_MAX_LENGTH = 1000;

/**
 * 말풍선마다 남긴 의견을 서버에 보낼 글 하나로 합친다.
 * 예) "밥은 먹었어?" → 말투가 달라요: 더 짧게 말해요
 * 한 줄에 말풍선 하나씩 두고, 한도를 넘으면 뒤를 자른다.
 */
export function buildPreviewFeedback(messages, marks) {
  const lines = Object.entries(marks)
    .filter(([index]) => messages[index] !== undefined)
    .map(([index, { reason, detail }]) => {
      const opinion = detail ? `${reason}: ${detail}` : reason;
      return `"${messages[index]}" → ${opinion}`;
    });
  return lines.join("\n").slice(0, PREVIEW_FEEDBACK_MAX_LENGTH);
}
