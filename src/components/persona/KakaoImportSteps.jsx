import { useId } from "react";
import styles from "./KakaoImport.module.css";

/**
 * 카톡 대화 가져오기 단계 조각들이다. 페르소나 만들기 시작 화면(③-2)과 설정 › 카톡 대화 첨부에서 함께 쓴다.
 * 단계 이동은 useKakaoImport가 맡고, 여기서는 화면만 그린다.
 */

/** 카톡 대화 내보내기 방법 안내다. */
export function ExportGuide() {
  return (
    <ol className={styles.guide}>
      <li>그 사람과의 대화방에서 오른쪽 위 ≡ 를 눌러요</li>
      <li>아래 설정(⚙) → 대화 내용 내보내기를 눌러요</li>
      <li>텍스트만 보내기로 휴대폰에 저장한 뒤 '네, 있어요'를 눌러요</li>
    </ol>
  );
}

/** 파일 고르기 카드. 버튼처럼 보이는 label을 누르면 파일 선택 창이 열린다. */
export function FileCard({ isBusy, onChoose }) {
  const inputId = useId();
  const handleChange = (event) => {
    onChoose(event.target.files?.[0]);
    // 같은 파일을 다시 골라도 change가 일어나도록 비운다.
    event.target.value = "";
  };
  return (
    <>
      <label htmlFor={inputId} className={isBusy ? styles.fileCardBusy : styles.fileCard}>
        <span className={styles.fileIcon} aria-hidden="true">
          <span>TXT</span>
          <span>CSV</span>
        </span>
        <span className={styles.fileText}>
          <b>{isBusy ? "파일을 읽는 중이에요…" : "네, 있어요"}</b>
          <span>카톡 대화 내보내기 파일(.txt·.csv)을 올리면 말투와 성격을 찾아 채워 드려요</span>
        </span>
      </label>
      {/* PC·폰은 .txt, 맥북은 .csv로 내보낸다. 서버가 파일 첫 줄을 보고 형식을 구분한다. */}
      <input
        id={inputId}
        type="file"
        accept=".txt,.csv,text/plain,text/csv"
        className={styles.fileInput}
        onChange={handleChange}
        disabled={isBusy}
      />
    </>
  );
}

/** 올린 파일과, 말투를 담을 사람 고르기. */
export function PickStep({ importState }) {
  const { file, speakers, speakerName, setSpeakerName, reset } = importState;
  return (
    <>
      <div className={styles.fileRow}>
        <span className={styles.fileName}>{file.name}</span>
        <span className={styles.fileMeta}>{speakers.length}명이 말했어요</span>
        <button type="button" className={styles.smallButton} onClick={reset}>
          다시 올리기
        </button>
      </div>
      <fieldset className={styles.speakers}>
        <legend className={styles.label}>누구의 말투를 담을까요? *</legend>
        {speakers.map((name) => (
          <label key={name} className={name === speakerName ? styles.speakerOn : styles.speaker}>
            <input
              type="radio"
              name="speaker"
              value={name}
              checked={name === speakerName}
              onChange={() => setSpeakerName(name)}
            />
            {name}
          </label>
        ))}
      </fieldset>
    </>
  );
}

/** 대화에서 찾은 자주 쓰는 표현을 그 사람의 말풍선처럼 보여준다. */
export function ExpressionList({ name, expressions }) {
  return (
    <>
      <h3 className={styles.label}>대화에서 찾은 {name}의 자주 쓰는 표현</h3>
      {expressions.length > 0 ? (
        <ul className={styles.bubbles}>
          {expressions.map((text) => (
            <li key={text} className={styles.bubble}>
              {text}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.muted}>예시로 보여 줄 만한 표현을 찾지 못했어요.</p>
      )}
    </>
  );
}
