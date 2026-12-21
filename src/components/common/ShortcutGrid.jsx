import styles from "./ShortcutGrid.module.css";

/** 바로가기 칸 하나다. 제목과 지금 값을 작게 보여준다. isDanger면 제목을 빨갛게 한다. */
export function ShortcutTile({ title, detail, onClick, isDanger = false, disabled = false }) {
  return (
    <button type="button" className={styles.tile} onClick={onClick} disabled={disabled}>
      <span className={isDanger ? styles.tileTitleDanger : styles.tileTitle}>{title}</span>
      <span className={styles.tileDetail}>{detail}</span>
    </button>
  );
}

/** 바로가기 칸 묶음이다. columns로 한 줄에 몇 칸 놓을지 정한다(1·2·3). */
export function ShortcutGroup({ title, caption, columns, children }) {
  const gridClass = { 1: styles.grid1, 2: styles.grid2, 3: styles.grid3 }[columns] ?? styles.grid2;
  return (
    <section className={styles.group}>
      <div className={styles.groupHead}>
        <h2 className={styles.groupTitle}>{title}</h2>
        {caption && <span className={styles.groupCaption}>{caption}</span>}
      </div>
      <div className={gridClass}>{children}</div>
    </section>
  );
}
