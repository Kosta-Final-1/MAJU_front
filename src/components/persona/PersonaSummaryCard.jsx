import { quoteParticle } from "../../utils/persona/koreanParticle.js";
import { splitChips } from "../../utils/persona/splitChips.js";
import styles from "./PersonaSummaryCard.module.css";

const EMPTY_TEXT = "아직 고르지 않았어요";
const CHIP_JOINER = " · ";

// 칩 이름 배열을 "다정한 · 담백한"처럼 잇는다. 없으면 안내 문구다.
const joinOrEmpty = (names) => (names.length > 0 ? names.join(CHIP_JOINER) : EMPTY_TEXT);

/**
 * 연보라 프로필 카드다. 초안의 관계·이름·호칭·성격과 말투 칩을 보여준다.
 * 말투(2단계)와 프로필 미리보기(5단계)에서 함께 쓴다. children은 카드 맨 아래(점선 아래)에 들어간다.
 */
export default function PersonaSummaryCard({ draft, speechStyles, children }) {
  const relationships = splitChips(draft.relationshipDescription);
  const userCallName = draft.userCallName ?? "";

  return (
    <div className={styles.card}>
      <div className={styles.topRow}>
        {relationships.length > 0 && (
          <span className={styles.badge}>{relationships.join(CHIP_JOINER)}</span>
        )}
        <span className={styles.name}>{draft.name}</span>
        {/* 카톡 분석 결과처럼 호칭을 아직 모를 때는 이 줄을 숨긴다. */}
        {userCallName && (
          <span className={styles.call}>
            나를 <b>{userCallName}</b>
            {quoteParticle(userCallName)} 불러요
          </span>
        )}
      </div>
      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>성격</dt>
          <dd>{joinOrEmpty(splitChips(draft.personalityDescription))}</dd>
        </div>
        <div className={styles.row}>
          <dt>말투</dt>
          <dd>{joinOrEmpty(speechStyles)}</dd>
        </div>
      </dl>
      {children}
    </div>
  );
}
