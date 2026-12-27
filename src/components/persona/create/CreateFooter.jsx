import { Link } from "react-router-dom";
import styles from "./CreateFooter.module.css";

/** 저장 실패 문구. errorLink({ to, label })를 주면 끝에 링크를 붙인다(예: 페르소나 한도 → 구독 관리). */
export function SubmitError({ message, errorLink }) {
  if (!message) return null;
  return (
    <p role="alert" className={styles.error}>
      {message}
      {errorLink && (
        <>
          {" "}
          <Link to={errorLink.to}>{errorLink.label}</Link>
        </>
      )}
    </p>
  );
}

/** 만들기 화면 맨 아래의 "이전/다음" 버튼 줄이다. "다음"은 form 제출 버튼이다. */
export default function CreateFooter({
  submitError,
  errorLink = null,
  isSubmitting = false,
  onBack,
  backLabel = "이전",
  nextLabel = "다음",
}) {
  return (
    <>
      <SubmitError message={submitError} errorLink={errorLink} />
      <div className={styles.actions}>
        <button type="button" className={styles.backButton} onClick={onBack}>
          {backLabel}
        </button>
        {/* 저장하는 동안 다시 누르지 못하게 막고, 기다리는 중임을 글자로 알려준다. */}
        <button type="submit" className={styles.nextButton} disabled={isSubmitting}>
          {isSubmitting ? "저장 중…" : nextLabel}
        </button>
      </div>
    </>
  );
}
