import { splitChips } from "../../../utils/persona/splitChips.js";
import FoldChips from "./FoldChips.jsx";
import styles from "./GlassSummary.module.css";

/** "성격 [다정한] [담백한]"처럼 이름표와 고른 칩을 한 줄로 보여준다. */
export function ChipRow({ label, names }) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      {names.length > 0 ? <FoldChips names={names} /> : <span className={styles.empty}>아직 고르지 않았어요</span>}
    </div>
  );
}

/** 지금까지 만든 그 사람 요약 카드다. children은 카드 맨 아래에 들어간다. */
export default function GlassSummary({ draft, speechStyles, className = "", children }) {
  return (
    <div className={`${styles.card} ${className}`}>
      <div className={styles.top}>
        <b>{draft.name}</b>
        {draft.userCallName && <span>나를 ‘{draft.userCallName}’ 하고 불러요</span>}
      </div>
      <ChipRow label="관계" names={splitChips(draft.relationshipDescription)} />
      <ChipRow label="성격" names={splitChips(draft.personalityDescription)} />
      <ChipRow label="말투" names={speechStyles} />
      {children}
    </div>
  );
}
