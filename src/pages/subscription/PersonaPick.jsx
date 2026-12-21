import { useState } from "react";
import { Link } from "react-router-dom";
import NotReadyDialog from "../../components/subscription/NotReadyDialog.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import useActivePersonas from "../../hooks/subscription/useActivePersonas.js";
import { FREE_PERSONA_LIMIT } from "../../utils/subscription/subscriptionPlans.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

/** 체크 목록. 처음에는 앞에서부터 한도만큼 체크해 둔다. */
function PickList({ personas }) {
  const [checkedIds, setCheckedIds] = useState(() =>
    personas.slice(0, FREE_PERSONA_LIMIT).map((persona) => persona.personaId),
  );
  const isFull = checkedIds.length >= FREE_PERSONA_LIMIT;

  const toggle = (personaId) =>
    setCheckedIds((current) =>
      current.includes(personaId) ? current.filter((id) => id !== personaId) : [...current, personaId],
    );

  return (
    <>
      <fieldset className={styles.pickList}>
        <legend className={styles.status}>
          무료 전환 · 이용 한도 {FREE_PERSONA_LIMIT}개 ({checkedIds.length} / {FREE_PERSONA_LIMIT} 선택)
        </legend>
        {personas.map((persona) => {
          const isChecked = checkedIds.includes(persona.personaId);
          return (
            <label key={persona.personaId} className={styles.pickItem}>
              <input
                type="checkbox"
                checked={isChecked}
                // 한도까지 골랐으면 나머지는 체크할 수 없다. 이미 고른 것은 풀 수 있다.
                disabled={!isChecked && isFull}
                onChange={() => toggle(persona.personaId)}
              />
              {persona.name}
              {persona.relationshipDescription ? ` · ${persona.relationshipDescription}` : ""}
            </label>
          );
        })}
      </fieldset>
      {personas.length <= FREE_PERSONA_LIMIT && (
        <p className={styles.noticeBox}>
          지금은 페르소나가 {FREE_PERSONA_LIMIT}개 이하라 모두 그대로 쓸 수 있어요.
        </p>
      )}
    </>
  );
}

/**
 * 이용할 페르소나 선택(M_Pick). 무료로 바뀔 때 쓸 페르소나 3개를 고르는 화면이다.
 * 페르소나 잠금 API가 없어서 "선택 확인"은 저장하지 않고 "준비 중" 안내만 띄운다.
 */
export default function PersonaPick() {
  const { personas, loadError, retry } = useActivePersonas();
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);

  let content;
  if (loadError) content = <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />;
  else if (!personas) content = <StatusMessage message="불러오는 중이에요." />;
  else if (!personas.length) content = <p className={styles.noticeBox}>아직 만든 페르소나가 없어요.</p>;
  else content = <PickList personas={personas} />;

  return (
    <SubscriptionLayout
      title="페르소나 선택"
      backTo="/my/settings"
      breadcrumb="마이 › 구독·결제 관리 › 이용할 페르소나 선택"
      footer={
        <div className={styles.footerActions}>
          <Link to="/my/settings" replace className={styles.secondaryButton}>
            취소
          </Link>
          <button type="button" className={styles.primaryButton} disabled={!personas?.length} onClick={() => setIsNoticeOpen(true)}>
            선택 확인
          </button>
        </div>
      }
    >
      {content}
      {isNoticeOpen && (
        <NotReadyDialog
          title="페르소나 선택은 준비 중이에요"
          message="유료 구독이 생기면 무료로 바뀔 때 쓸 페르소나를 여기서 고를 수 있어요. 지금 고른 내용은 저장되지 않아요."
          onClose={() => setIsNoticeOpen(false)}
        />
      )}
    </SubscriptionLayout>
  );
}
