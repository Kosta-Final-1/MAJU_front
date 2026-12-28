import FindingDots from "../FindingDots.jsx";
import FoldChips from "./FoldChips.jsx";
import styles from "./Pick.module.css";

/** 고르는 칸 하나다. 고른 것만 살구색 칩으로 보여주고, 누르면 고르기 시트를 연다(onOpen). isFinding이면 카톡에서 찾는 중이라고 함께 알린다. */
export default function PickRow({ title, isRequired = false, isFinding = false, names, errorMessage, onOpen }) {
  return (
    <div className={errorMessage ? styles.wrongRow : styles.row} onClick={onOpen}>
      <button type="button" className={styles.rowButton} aria-haspopup="dialog">
        {title}
        {isRequired && " *"}
        <small>{isRequired ? "" : "선택"}</small>
        <span>{names.length > 0 ? "바꾸기" : "고르기"}</span>
      </button>
      <div className={styles.picked}>
        {names.length > 0 && <FoldChips names={names} />}
        {isFinding && <FindingDots>{names.length > 0 ? "더 찾는 중이에요" : "찾는 중이에요. 먼저 골라도 돼요"}</FindingDots>}
        {names.length === 0 && !isFinding && "아직 고르지 않았어요"}
      </div>
      {errorMessage && (
        <p role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
