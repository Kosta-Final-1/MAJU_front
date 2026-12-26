const PATHS = {
  close: "M6 6l12 12M18 6L6 18",
  share: "M12 15V4M8 7.5l4-4 4 4M7 11H5.500v9.500h13V11H17",
  save: "M12 4v11M8 11.500l4 4 4-4M5 20h14",
  copy: "M11 9h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM15 5.500A2 2 0 0 0 13 4H6a2 2 0 0 0-2 2v7a2 2 0 0 0 1.500 2",
  check: "M5 12.5l4.5 4.5L19 7.5",
  back: "M15 18l-6-6 6-6",
  next: "M9 5l7 7-7 7",
  lock: "M8 11h8a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM9 11V8a3 3 0 0 1 6 0v3",
  plus: "M12 5v14M5 12h14",
  day: "M6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5zM8 3v4M16 3v4M4 10h16",
  star: "M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8z",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8.5h5M9.5 12.5h5",
  people: "M12.5 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5M16 6a3.2 3.2 0 0 1 0 6M18 14.5c1.7.8 2.7 2.3 3 4.5",
  bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4",
  logout: "M14 4H6v16h8M11 12h9M17 9l3 3-3 3",
  leave: "M13.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M4 19c.6-3.3 3-5 6-5 1.5 0 2.8.4 3.8 1.1M16 16l5 5M21 16l-5 5",
  photo: "M6 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 17l5-5 4 4 2.5-2.5L20 18M16.5 9.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  person: "M15.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M5 20c.7-3.6 3.4-5.5 7-5.5s6.300 1.900 7 5.500",
  file: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  note: "M5 4h14v16H5zM8.500 9h7M8.500 13h7M8.500 17h4",
  trash: "M5 7h14M10 4h4M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5",
  eye: "M3 12s3.300-6 9-6 9 6 9 6-3.300 6-9 6-9-6-9-6zM14.500 12a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0",
};

/** 설정 화면에서 쓰는 선 아이콘이다. */
export default function SettingIcon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
