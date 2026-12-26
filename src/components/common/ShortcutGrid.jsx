import SettingIcon from "./SettingIcon.jsx";
import styles from "./ShortcutGrid.module.css";

/** 바로가기 한 줄이다. 아이콘과 제목은 왼쪽, 지금 값은 오른쪽에 보여준다. isDanger면 붉게 한다. */
export function ShortcutTile({ icon, title, detail, onClick, isDanger = false, disabled = false }) {
  return (
    <button type="button" className={isDanger ? styles.rowDanger : styles.row} onClick={onClick} disabled={disabled}>
      <SettingIcon name={icon} />
      <span className={styles.title}>{title}</span>
      <span className={styles.detail}>{detail}</span>
    </button>
  );
}

/** 오른쪽에 "+ 추가" 버튼이 함께 있는 바로가기 한 줄이다. */
export function ShortcutAddTile({ icon, title, addLabel, onClick, onAdd }) {
  return (
    <div className={styles.addRow}>
      <ShortcutTile icon={icon} title={title} onClick={onClick} />
      <button type="button" className={styles.add} aria-label={addLabel} onClick={onAdd}>+ 추가</button>
    </div>
  );
}

/** 바로가기 줄 묶음이다. */
export function ShortcutGroup({ title, caption, children }) {
  return (
    <section className={styles.group}>
      <div className={styles.head}>
        <h2>{title}</h2>
        {caption && <span>{caption}</span>}
      </div>
      <div className={styles.rows}>{children}</div>
    </section>
  );
}
