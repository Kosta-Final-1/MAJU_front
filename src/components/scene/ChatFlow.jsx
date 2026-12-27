import { useEffect, useRef } from "react";
import styles from "./ChatFlow.module.css";

// x는 가로 위치(0 왼쪽 ~ 1 오른쪽), depth는 가까운 정도다. name이 없으면 내가 보낸 말이다.
const MESSAGES = [
  { name: "할머니", text: "우리 강아지, 밥은 먹었니?", x: 0.02, depth: 1 },
  { text: "응 할머니, 방금 먹었어", x: 0.94, depth: 1 },
  { name: "할머니", text: "아이고 잘했다. 감기 조심하고.", x: 0.1, depth: 0.94 },
  { name: "민준", text: "야 오늘 하늘 봤냐? 완전 네 취향", x: 0, depth: 1.03 },
  { text: "ㅋㅋㅋ 안 그래도 사진 찍었어", x: 1, depth: 0.96 },
  { name: "엄마", text: "도착하면 전화해. 늦어도 괜찮아.", x: 0.06, depth: 1 },
  { text: "지금 버스 탔어, 금방 가", x: 0.9, depth: 1.02 },
  { name: "레이", text: "오늘은 좀 어땠어? 천천히 말해줘.", x: 0.03, depth: 0.95 },
  { text: "조금 지쳤는데 네 말 들으니까 괜찮아", x: 1, depth: 1 },
];
// 뒤에서 흐리게 올라가는 말풍선. start는 처음 높이다.
const FAR_MESSAGES = [
  { text: "그때 거기 기억나?", x: 0.62, start: 0.1 },
  { text: "보고 싶었어", x: 0.12, start: 0.38 },
  { text: "또 얘기하자", x: 0.7, start: 0.62 },
  { text: "잘 자, 내일 봐", x: 0.2, start: 0.86 },
];
const SPEED = 36; // 1초에 올라가는 높이(px)

const ease = (value) => {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
};

/** 대화 말풍선이 아래에서 나와 천천히 올라가다가 위에서 흐려지며 사라지는 장식이다. */
export default function ChatFlow() {
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const bubbles = [...stage.querySelectorAll("[data-bubble]")];
    const farBubbles = [...stage.querySelectorAll("[data-far]")];
    // 첫 화면의 거울 속에서 미리 보일 때(inert)는 첫 장면에 멈춰 있어야 넘어올 때 이어진다
    const isStill =
      matchMedia("(prefers-reduced-motion: reduce)").matches || stage.closest("[inert]") !== null;
    let width, height, loop, tops, heights;
    let time = 0, last = 0, frame = 0;

    const measure = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      heights = bubbles.map((bubble) => bubble.offsetHeight);
      loop = 0;
      tops = heights.map((bubbleHeight, i) => {
        const top = loop;
        loop += bubbleHeight + (MESSAGES[i + 1]?.name ? 24 : 13);
        return top;
      });
      loop = Math.max(loop, height + 90);
    };

    const draw = () => {
      bubbles.forEach((bubble, i) => {
        const { x, depth } = MESSAGES[i];
        const risen = (((time * SPEED + height * 0.7 - tops[i]) % loop) + loop) % loop;
        const y = height - risen;
        const appear = ease((risen - heights[i] * 0.8) / 46);
        const remain = ease((y + heights[i] * 0.4) / 92);
        const scale = depth * (0.84 + 0.16 * appear);
        bubble.style.opacity = appear * remain;
        bubble.style.filter = remain < 0.98 ? `blur(${((1 - remain) * 5).toFixed(1)}px)` : "";
        bubble.style.transform =
          `translate3d(${(width - bubble.offsetWidth) * x}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      });
      farBubbles.forEach((bubble, i) => {
        const { x, start } = FAR_MESSAGES[i];
        const risen = (time * 0.034 + start) % 1;
        bubble.style.opacity = 0.42 * ease(risen * 5) * ease((1 - risen) * 5);
        bubble.style.transform =
          `translate3d(${(width - bubble.offsetWidth) * x}px, ${(height * (1 - risen) - 14).toFixed(2)}px, 0)`;
      });
    };

    const tick = (now) => {
      time += Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    // 글꼴이 늦게 와서 말풍선 크기가 바뀌어도 다시 잰다
    const observer = new ResizeObserver(() => {
      measure();
      draw();
    });
    [stage, ...bubbles].forEach((element) => observer.observe(element));
    measure();
    draw();
    if (!isStill) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true">
      {FAR_MESSAGES.map(({ text }) => (
        <span key={text} data-far className={styles.far}>{text}</span>
      ))}
      {MESSAGES.map(({ name, text }) => (
        <div key={text} data-bubble className={name ? styles.received : styles.sent}>
          {name && <small className={styles.name}>{name}</small>}
          <span className={styles.bubble}>{text}</span>
        </div>
      ))}
    </div>
  );
}
