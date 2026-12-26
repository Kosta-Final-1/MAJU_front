import { useState } from "react";
import { isPageSliding } from "../../common/pageSlide.js";
import sheetStyles from "../../common/GlassSheet.module.css";
import styles from "./CreateScreen.module.css";

const STEPS = [1, 2, 3, 4, 5];

function BackIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#eef3ff" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

/**
 * 페르소나 만들기 화면들의 공통 틀이다. 제목 줄 → 진행 막대 → 스크롤되는 본문 → 아래 버튼 순서다.
 * - step: 진행 막대에서 지금 단계(1~5). 없으면 막대를 그리지 않는다.
 * - onSubmit: 넘기면 전체를 form으로 감싼다. 아래 버튼이 제출 버튼일 때 쓴다.
 * - overlay: 본문 위에 뜨는 시트·팝업. isSheetOpen이면 뒤 화면이 흐려지고 누를 수 없다.
 * - bodyClassName: 본문 배치를 바꿀 때 쓴다.
 */
export default function CreateScreen({
  title = "페르소나 만들기",
  step,
  onBack,
  onSubmit,
  footer,
  overlay,
  isSheetOpen = false,
  bodyClassName = "",
  children,
}) {
  // 저장한 뒤 넘어오는 화면은 화면 전체를 밀지 못해서, 본문만 옆에서 밀려 들어오게 한다.
  const [isArriving] = useState(() => !isPageSliding());
  const Stage = onSubmit ? "form" : "div";

  return (
    <main className={`phone ${sheetStyles.root}`}>
      <Stage
        className={`${styles.stage} ${isSheetOpen ? sheetStyles.behind : sheetStyles.layer}`}
        inert={isSheetOpen}
        {...(onSubmit && { onSubmit, noValidate: true })}
      >
        <div className={styles.glow}></div>
        <header className={styles.header}>
          {onBack && (
            <button type="button" className={styles.backButton} aria-label="뒤로가기" onClick={onBack}>
              <BackIcon />
            </button>
          )}
          <span>{title}</span>
        </header>
        {step && (
          <div className={styles.progress} role="img" aria-label={`${STEPS.length}단계 중 ${step}단계`}>
            {STEPS.map((number) => (
              <span key={number} className={number < step ? styles.filledBar : number === step ? styles.currentBar : styles.bar} />
            ))}
          </div>
        )}
        <div className={`${styles.body} ${isArriving ? styles.arriving : ""} ${bodyClassName}`}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </Stage>
      {overlay}
    </main>
  );
}
