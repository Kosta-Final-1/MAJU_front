// 채팅방에서 말풍선이 움직이는 모양. 움직임 줄이기를 켠 기기에서는 모두 건너뛴다.
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 새 말이 붙을 때 앞의 줄들이 뚝 끊기지 않고 distance(px)만큼 밀려 올라간다. */
export function pushUp(rows, distance) {
  if (isStill() || distance <= 0) return;
  rows.forEach((row) => row.animate(
    [{ transform: `translateY(${distance}px)` }, { transform: "none" }],
    { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  ));
}

/** 보낸 말풍선이 입력창 자리에서 떠올라 제자리로 간다. */
export function flyFromInput(bubble, input) {
  if (isStill()) return;
  const from = input.getBoundingClientRect();
  const to = bubble.getBoundingClientRect();
  bubble.style.transformOrigin = "100% 50%";
  bubble.animate([
    { transform: `translate(${from.right - to.right}px, ${from.top - to.top}px) scaleX(${Math.min(1.6, from.width / to.width)})`, opacity: 0.7 },
    { transform: "none", opacity: 1 },
  ], { duration: 420, easing: "cubic-bezier(0.2, 0.9, 0.25, 1.08)" });
}

/** 답장이 왼쪽 아래에서 톡 떠오른다. */
export function popIn(bubble) {
  if (isStill()) return;
  bubble.style.transformOrigin = "0 100%";
  bubble.animate(
    [{ transform: "translateY(0.75rem) scale(0.6)", opacity: 0 }, { transform: "none", opacity: 1 }],
    { duration: 400, easing: "cubic-bezier(0.2, 0.9, 0.25, 1.15)" },
  );
}

/** 앨범에서 고른 사진(picked)이 그 자리에서 말풍선까지 날아간다. 날아가는 동안만 page 위에 사본을 띄운다. */
export function flyPhoto(bubble, picked, page) {
  if (isStill()) return;
  const from = picked.getBoundingClientRect();
  const to = bubble.getBoundingClientRect();
  const home = page.getBoundingClientRect();
  const copy = picked.cloneNode(true);
  copy.style.cssText = `position:absolute;z-index:9;overflow:hidden;border-radius:1rem;transform-origin:0 0;transition:none;`
    + `left:${to.left - home.left}px;top:${to.top - home.top}px;width:${to.width}px;height:${to.height}px`;
  page.append(copy);
  bubble.style.visibility = "hidden";
  copy.animate([
    { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
    { transform: "none" },
  ], { duration: 520, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }).finished.finally(() => {
    bubble.style.visibility = "";
    copy.remove();
  });
}
