import { useEffect, useLayoutEffect, useRef, useState } from "react";
import AlbumPhoto from "./AlbumPhoto.jsx";
import styles from "./AlbumBook.module.css";

const SWIPE_MIN = 40; // 마우스로 이만큼(px) 끌면 다음 사진으로 넘긴다

const addedDate = (createdAt) => new Date(createdAt).toLocaleDateString("ko-KR");

/**
 * 사진을 한 장씩 옆으로 넘겨 보는 카드 줄이다. 처음에는 startIndex번째 사진을 보여준다.
 * 가운데 온 사진이 바뀌면 onChange(순서), 가운데 사진을 누르면 onOpen(사진)을 부른다. isLocked면 넘길 수 없다(공유 중).
 */
export default function AlbumCards({ photos, index, startIndex, isLocked, onChange, onOpen }) {
  const railRef = useRef(null);
  const dragRef = useRef(null);
  const [firstIndex] = useState(startIndex);

  const leftOf = (position) => {
    const cards = railRef.current.children;
    return cards[position].offsetLeft - cards[0].offsetLeft;
  };
  const moveTo = (position) => {
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    railRef.current.scrollTo({ left: leftOf(position), behavior: isStill ? "auto" : "smooth" });
  };

  useLayoutEffect(() => {
    const rail = railRef.current;
    const card = rail.children[firstIndex];
    if (card) rail.scrollLeft = card.offsetLeft - rail.children[0].offsetLeft;
  }, [firstIndex]);

  const handleScroll = () => {
    const step = photos.length > 1 ? leftOf(1) : 1;
    const next = Math.max(0, Math.min(photos.length - 1, Math.round(railRef.current.scrollLeft / step)));
    if (next !== index) onChange(next);
  };

  // 휴대폰은 손가락으로 밀면 브라우저가 넘겨 준다. PC에서는 마우스로 끌어도 넘어가게 한다.
  useEffect(() => {
    const rail = railRef.current;
    const handleMove = (event) => {
      const drag = dragRef.current;
      if (!drag) return;
      rail.style.scrollSnapType = "none";
      rail.scrollLeft = drag.left - (event.clientX - drag.x);
    };
    const handleUp = (event) => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      const distance = event.clientX - drag.x;
      if (Math.abs(distance) > 4) drag.onMoved(distance);
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, []);

  const wasDragged = useRef(false);
  const handlePointerDown = (event) => {
    wasDragged.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0 || isLocked) return;
    const from = index;
    dragRef.current = {
      x: event.clientX,
      left: railRef.current.scrollLeft,
      onMoved: (distance) => {
        wasDragged.current = true;
        const turn = distance < -SWIPE_MIN ? 1 : distance > SWIPE_MIN ? -1 : 0;
        moveTo(Math.max(0, Math.min(photos.length - 1, from + turn)));
      },
    };
  };
  // 끌어서 넘기는 움직임이 끝나면 손가락으로 넘길 때처럼 다시 칸에 맞춰 멈추게 한다.
  const handleScrollEnd = () => {
    if (!dragRef.current) railRef.current.style.scrollSnapType = "";
  };

  const handleClick = (event, photo, position) => {
    // 마우스로 끌고 놓은 것은 누른 것으로 보지 않는다. 키보드로 누르면 detail이 0이다.
    if (isLocked || (wasDragged.current && event.detail > 0)) return;
    if (position === index) onOpen(photo);
    else moveTo(position);
  };

  return (
    <ul
      ref={railRef}
      className={`${styles.rail} ${isLocked ? styles.locked : ""}`}
      onScroll={handleScroll}
      onScrollEnd={handleScrollEnd}
      onPointerDown={handlePointerDown}
      onDragStart={(event) => event.preventDefault()}
    >
      {photos.map((photo, position) => (
        <li key={photo.imageId} className={position === index ? styles.current : styles.card}>
          <button type="button" onClick={(event) => handleClick(event, photo, position)}
            aria-label={`${photo.caption || "추억 사진"} 크게 보기`}>
            <AlbumPhoto imageId={photo.imageId} alt="" className={styles.cardPhoto} />
            <span className={photo.caption ? styles.caption : styles.noCaption}>
              {photo.caption || "사진 이야기를 남겨 주세요"}
            </span>
            <small>{addedDate(photo.createdAt)}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}
