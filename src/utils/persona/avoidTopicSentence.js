import { withParticle } from "./koreanParticle.js";

/**
 * 고른 이야기들을 "나는 욕설이랑 죽음에 대해 먼저 말하지 않을게"처럼 한 문장으로 만든다.
 * 마지막 것 앞까지만 "랑/이랑"을 붙인다. 고른 것이 없으면 ""를 돌려준다.
 */
export const avoidTopicSentence = (topics) => {
  if (topics.length === 0) return "";
  const joined = [...topics.slice(0, -1).map((topic) => topic + withParticle(topic)), topics.at(-1)];
  return `나는 ${joined.join(" ")}에 대해 먼저 말하지 않을게`;
};
