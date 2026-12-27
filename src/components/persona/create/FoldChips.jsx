import { useLayoutEffect, useRef, useState } from "react";
import styles from "./FoldChips.module.css";

/** 고른 것들을 살구색 칩으로 보여준다. 한 줄을 넘으면 접어 두고 "+N ⌄" 버튼으로 펼친다. */
export default function FoldChips({ names }) {
  const listRef = useRef(null);
  const moreRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  // under: 한 줄에 안 들어간 개수, height: 다 펼쳤을 때 높이(px)
  const [size, setSize] = useState({ under: 0, height: 0 });

  useLayoutEffect(() => {
    const list = listRef.current;
    const more = moreRef.current;
    const countUnder = () =>
      [...list.children].filter((chip) => chip.offsetTop > list.firstElementChild.offsetTop + 4).length;
    // 버튼이 없을 때 다 들어가는지 먼저 보고, 안 들어가면 버튼을 둔 채로 다시 센다.
    const watch = new ResizeObserver(() => {
      more.style.display = "none";
      if (countUnder() > 0) more.style.display = "";
      setSize({ under: countUnder(), height: list.scrollHeight });
    });
    watch.observe(list);
    return () => watch.disconnect();
  }, [names.length]);

  return (
    <span className={styles.fold}>
      <span ref={listRef} className={styles.list} style={isOpen ? { maxHeight: size.height } : undefined}>
        {names.map((name) => (
          <span key={name} className={styles.chip}>
            {name}
          </span>
        ))}
      </span>
      <button
        ref={moreRef}
        type="button"
        className={styles.more}
        aria-expanded={isOpen}
        aria-label={isOpen ? "접기" : `${size.under}개 더 보기`}
        onClick={(event) => {
          event.stopPropagation(); // 고르기 칸 안에 있을 때 시트가 열리지 않게 한다
          setIsOpen(!isOpen);
        }}
      >
        {!isOpen && `+${size.under}`}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </span>
  );
}
