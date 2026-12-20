const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
// 한글 글자는 받침 종류 28개씩 묶여 있어서, 나머지가 0이면 받침이 없다.
const FINAL_CONSONANT_COUNT = 28;

// 마지막 글자에 받침이 있는지 본다. 한글이 아니면(영어·숫자) 받침이 없는 것으로 본다.
const hasFinalConsonant = (word) => {
  const code = word.charCodeAt(word.length - 1);
  const isHangul = code >= HANGUL_START && code <= HANGUL_END;
  return isHangul && (code - HANGUL_START) % FINAL_CONSONANT_COUNT !== 0;
};

/** "지우야라고", "엄마랑이라고"처럼 받침에 맞는 "라고/이라고"를 돌려준다. */
export const quoteParticle = (word) => (hasFinalConsonant(word) ? "이라고" : "라고");

/** "하루가", "지민이"처럼 받침에 맞는 "가/이"를 돌려준다. */
export const subjectParticle = (word) => (hasFinalConsonant(word) ? "이" : "가");

/** "하루는", "지민은"처럼 받침에 맞는 "는/은"을 돌려준다. */
export const topicParticle = (word) => (hasFinalConsonant(word) ? "은" : "는");

/** "욕설이랑", "죽음이랑", "돈이랑", "뒷담화랑"처럼 받침에 맞는 "랑/이랑"을 돌려준다. */
export const withParticle = (word) => (hasFinalConsonant(word) ? "이랑" : "랑");

/** "하루라면", "지민이라면"처럼 받침에 맞는 "라면/이라면"을 돌려준다. */
export const ifParticle = (word) => (hasFinalConsonant(word) ? "이라면" : "라면");
/** "하루와", "지민과"처럼 받침에 맞는 "와/과"를 돌려준다. */
export const andParticle = (word) => (hasFinalConsonant(word) ? "과" : "와");
