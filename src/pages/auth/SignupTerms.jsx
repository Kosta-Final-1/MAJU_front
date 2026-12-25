import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { slideToPage } from "../../components/common/pageSlide.js";
import SlideLink from "../../components/common/SlideLink.jsx";
import policyText from "./signupPolicyText.json";
import styles from "./SignupTerms.module.css";

const POLICIES = [
  {
    id: "service", title: "서비스 이용약관", required: true,
    label: "서비스 이용약관을 확인했고 동의합니다.",
  },
  {
    id: "privacy", title: "개인정보 수집·이용 동의", required: true,
    label: "위 내용을 확인했고 개인정보 수집·이용에 동의합니다.",
  },
  {
    id: "ai", title: "AI 서비스 이용 고지", required: true,
    label: "대화 상대가 AI이며, 그 말이 실제 인물의 뜻이 아님을 이해했습니다.",
  },
  {
    id: "persona", title: "페르소나 운영 정책 · 금지 행위", required: true,
    label: "페르소나 운영 정책을 확인했고 지키겠습니다.",
  },
  {
    id: "marketing", title: "마케팅·이벤트 알림 수신 동의", required: false,
    label: "마케팅·이벤트 알림을 받겠습니다.",
  },
];
const REQUIRED_IDS = ["age", ...POLICIES.filter((policy) => policy.required).map(({ id }) => id)];
const CONSENT_IDS = ["age", ...POLICIES.map(({ id }) => id)];

// "제1조", "1. "로 시작하거나 짧은 줄은 소제목으로 굵게 보여준다
function isPolicyHeading(paragraph) {
  return /^(제\d+조|\d+\. )/.test(paragraph) ||
    (paragraph.length <= 14 && !paragraph.endsWith(".") && !paragraph.includes(" · "));
}

export default function SignupTerms() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [accepted, setAccepted] = useState(() => state?.signupConsents ?? {});
  const remaining = REQUIRED_IDS.filter((id) => accepted[id] !== true).length;
  const allAccepted = CONSENT_IDS.every((id) => accepted[id] === true);

  function handleToggle(event) {
    const { name, checked } = event.target;
    setAccepted((previous) => ({ ...previous, [name]: checked }));
  }

  function handleToggleAll(event) {
    const { checked } = event.target;
    setAccepted(Object.fromEntries(CONSENT_IDS.map((id) => [id, checked])));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (remaining > 0) return;

    slideToPage(() => navigate("/signup", { state: { signupConsents: accepted } }));
  }

  // 약관 전문은 화살표를 눌렀을 때 대화상자로 연다
  function openPolicy(id) {
    const dialog = document.getElementById(`policy-dialog-${id}`);
    dialog.showModal();
    dialog.querySelector('[role="region"]').scrollTop = 0;
  }

  function closePolicy(id) {
    document.getElementById(`policy-dialog-${id}`).close();
  }

  function handleAgree(id) {
    setAccepted((previous) => ({ ...previous, [id]: true }));
    closePolicy(id);
  }

  return (
    <main className={`phone ${styles.page}`}>
      <header className={styles.header}>
        <SlideLink isBack to="/login" state={{ fromApp: true }} aria-label="뒤로 가기" className={styles.back}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"></path></svg>
        </SlideLink>
        <h1>약관 동의</h1>
      </header>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.content}>
          <h2>MAJU를 시작하기 전에<br />약관을 확인해 주세요.</h2>
          <p className={styles.hint}>화살표를 누르면 자세한 내용을 볼 수 있어요.</p>
          <label className={`${styles.check} ${styles.all}`}>
            <input type="checkbox" checked={allAccepted} onChange={handleToggleAll} />
            <span>전체 동의 (선택 포함)</span>
          </label>
          <ul className={styles.items}>
            <li>
              <label className={styles.check}>
                <input type="checkbox" name="age" checked={accepted.age === true} onChange={handleToggle} />
                <span>(필수) 만 14세 이상이에요</span>
              </label>
            </li>
            {POLICIES.map(({ id, title, required }) => (
              <li key={id}>
                <label className={styles.check}>
                  <input
                    type="checkbox"
                    name={id}
                    checked={accepted[id] === true}
                    onChange={handleToggle}
                  />
                  <span>({required ? "필수" : "선택"}) {title}</span>
                </label>
                <button
                  type="button"
                  className={styles.more}
                  aria-label={`${title} 내용 보기`}
                  onClick={() => openPolicy(id)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <footer className={styles.footer}>
          <p aria-live="polite">
            {remaining > 0 ? `필수 항목 ${remaining}개가 남았어요.` : "필수 항목에 모두 동의했어요."}
          </p>
          <button type="submit" disabled={remaining > 0} className={styles.submit}>동의하고 회원가입하기</button>
        </footer>
      </form>
      {POLICIES.map(({ id, title, label }) => (
        <dialog
          key={id}
          id={`policy-dialog-${id}`}
          aria-labelledby={`policy-${id}`}
          className={`phone ${styles.dialog}`}
        >
          <header className={styles.header}>
            <button type="button" aria-label="닫기" className={styles.back} onClick={() => closePolicy(id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"></path></svg>
            </button>
            <h2 id={`policy-${id}`}>{title}</h2>
          </header>
          <div
            className={styles.policyText}
            role="region"
            aria-labelledby={`policy-${id}`}
            tabIndex={0}
          >
            {policyText[id].map((paragraph, index) => (
              <p key={`${id}-${index}`} className={isPolicyHeading(paragraph) ? styles.policyHeading : undefined}>
                {paragraph}
              </p>
            ))}
          </div>
          <footer className={styles.footer}>
            <p>{label}</p>
            <button type="button" className={styles.submit} onClick={() => handleAgree(id)}>
              {accepted[id] === true ? "확인" : "동의하기"}
            </button>
          </footer>
        </dialog>
      ))}
    </main>
  );
}
