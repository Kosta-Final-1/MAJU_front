const PATHS = {
  back: "m15 5-7 7 7 7",
  next: "m9 5 7 7-7 7",
  up: "m5 15 7-7 7 7",
  down: "m5 9 7 7 7-7",
  search: "M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0 M16 16l4 4",
  send: "M12 19V6 M6 12l6-6 6 6",
  plus: "M12 5v14 M5 12h14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  close: "M5.5 5.5l13 13 M18.5 5.5l-13 13",
  refresh: "M20 7v5h-5 M20 12a8 8 0 1 0-2 6",
  lock: "M6 10h12v11H6z M8 10V6a4 4 0 0 1 8 0v4",
  image: "M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z M4 17l5-5 4 4 2.5-2.5L20 18 M16.5 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2",
};

// 채팅 화면에서 사용하는 선형 아이콘을 같은 굵기로 표시한다.
export default function ChatIcon({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name] ?? PATHS.close} />
    </svg>
  );
}
