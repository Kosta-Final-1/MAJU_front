import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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

    navigate("/signup", { state: { signupConsents: accepted } });
  }

  return (
    <main className={`phone ${styles.page}`}>
      <header className={styles.header}>
        <Link to="/login" state={{ fromApp: true }} aria-label="뒤로 가기">‹</Link>
        <h1>약관 동의</h1>
      </header>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.content}>
          <h2>MAJU를 시작하기 전에<br />약관을 확인해 주세요.</h2>
          <p className={styles.hint}>아래로 내려 읽은 뒤 항목마다 체크해 주세요.</p>
          <label className={styles.check}>
            <input type="checkbox" checked={allAccepted} onChange={handleToggleAll} />
            <span><strong>전체 동의</strong><small>필수와 선택 항목에 모두 동의해요.</small></span>
          </label>
          <label className={styles.check}>
            <input type="checkbox" name="age" checked={accepted.age === true} onChange={handleToggle} />
            <span>[필수] 만 14세 이상이에요.</span>
          </label>
          {POLICIES.map(({ id, title, required, label }) => (
            <section className={styles.policy} key={id}>
              <h3 id={`policy-${id}`}>
                <span className={required ? styles.required : styles.optional}>
                  {required ? "필수" : "선택"}
                </span>
                {title}
              </h3>
              <div
                className={styles.policyText}
                role="region"
                aria-labelledby={`policy-${id}`}
                tabIndex={0}
              >
                {policyText[id].map((paragraph, index) => (
                  <p key={`${id}-${index}`}>{paragraph}</p>
                ))}
              </div>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  name={id}
                  checked={accepted[id] === true}
                  onChange={handleToggle}
                />
                <span>{label}</span>
              </label>
            </section>
          ))}
        </div>
        <footer className={styles.footer}>
          <p aria-live="polite">
            {remaining > 0 ? `필수 항목 ${remaining}개가 남았어요.` : "필수 항목에 모두 동의했어요."}
          </p>
          <button type="submit" disabled={remaining > 0}>동의하고 회원가입하기</button>
        </footer>
      </form>
    </main>
  );
}
