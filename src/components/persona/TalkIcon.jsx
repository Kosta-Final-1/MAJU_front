import styles from "./TalkIcon.module.css";

/** 카톡 파일을 올리는 카드의 노란 카톡 그림이다. 만들기 시작과 설정 › 카톡 대화 첨부에서 함께 쓴다. */
export default function TalkIcon() {
  return (
    <span className={styles.icon} aria-hidden="true">
      <svg width="48" height="48" viewBox="-19 -87 580 580">
        <path
          fill="#3c2623"
          d="M271 39c99 0 180 63 180 141s-81 141-180 141q-16 0-31-2c-24 18-50 37-71 47-10 5-14 1-12-8 4-18 13-42 20-60C126 273 91 230 91 180 91 102 172 39 271 39z"
        />
        <path
          fill="none"
          stroke="#fee500"
          strokeWidth="25"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M146 150h50M171 150v66M204 216l29-66 29 66M214 197h38M290 150v66h30M349 150v66M390 150l-36 36 36 30"
        />
      </svg>
    </span>
  );
}
