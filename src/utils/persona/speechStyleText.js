import { CHIP_SEPARATOR } from "./toPersonaRequest.js";
import { splitChips } from "./splitChips.js";

// 말투 칸 하나에 칩과 메모를 함께 담는다. 첫 줄은 칩, 줄바꿈 뒤는 메모다.
const MEMO_SEPARATOR = "\n";

/**
 * 고른 말투 칩과 메모를 speechStyle 문자열 하나로 합친다. 예: "반말,다정한\n밥은 먹었어?를 자주 말해요"
 * 메모가 없으면 칩만 보낸다. 칩 이름에는 줄바꿈이 들어갈 수 없어서(한 줄 입력칸) 첫 줄바꿈으로 둘을 가를 수 있다.
 */
export const joinSpeechStyle = ({ speechStyles, memo }) => {
  const chips = speechStyles.join(CHIP_SEPARATOR);
  const trimmedMemo = memo.trim();
  return trimmedMemo ? `${chips}${MEMO_SEPARATOR}${trimmedMemo}` : chips;
};

/** joinSpeechStyle의 반대다. 저장된 speechStyle을 칩 배열과 메모로 나눈다. null이면 빈 값이다. */
export const splitSpeechStyle = (text) => {
  const value = text ?? "";
  const index = value.indexOf(MEMO_SEPARATOR);
  if (index < 0) return { speechStyles: splitChips(value), memo: "" };
  return {
    speechStyles: splitChips(value.slice(0, index)),
    memo: value.slice(index + MEMO_SEPARATOR.length),
  };
};
