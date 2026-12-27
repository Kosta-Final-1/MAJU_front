import { useState } from "react";
import SettingIcon from "../../components/common/SettingIcon.jsx";
import SlideLink from "../../components/common/SlideLink.jsx";
import PersonaPortrait from "../../components/image/PersonaPortrait.jsx";
import NotReadyDialog from "../../components/subscription/NotReadyDialog.jsx";
import StatusMessage from "../../components/persona/StatusMessage.jsx";
import useActivePersonas from "../../hooks/subscription/useActivePersonas.js";
import { FREE_PERSONA_LIMIT } from "../../utils/subscription/subscriptionPlans.js";
import SubscriptionLayout from "./SubscriptionLayout.jsx";
import styles from "./Subscription.module.css";

/** 얼굴을 눌러 고르는 목록. 한도까지 골랐으면 나머지는 고를 수 없고, 이미 고른 것은 풀 수 있다. */
function FaceList({ personas, checkedIds, onToggle }) {
  const isFull = checkedIds.length >= FREE_PERSONA_LIMIT;
  return (
    <>
      <div className={styles.lead}>
        <h2>계속 함께할 {FREE_PERSONA_LIMIT}명을 골라요</h2>
        <p>
          {personas.length <= FREE_PERSONA_LIMIT
            ? `지금은 ${FREE_PERSONA_LIMIT}명 이하라 모두 그대로 함께할 수 있어요`
            : `무료에서는 ${FREE_PERSONA_LIMIT}명까지 이야기할 수 있어요`}
        </p>
      </div>
      <div className={styles.seats} aria-hidden="true">
        {Array.from({ length: FREE_PERSONA_LIMIT }, (_, index) => (
          <i key={index} className={index < checkedIds.length ? styles.seatOn : undefined} />
        ))}
      </div>
      <ul className={styles.people}>
        {personas.map((persona) => {
          const isChecked = checkedIds.includes(persona.personaId);
          return (
            <li key={persona.personaId}>
              <label>
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={!isChecked && isFull}
                  onChange={() => onToggle(persona.personaId)}
                />
                <span className={styles.face}>
                  <PersonaPortrait imageId={persona.imageId} name={persona.name} />
                  <span className={styles.tick}><SettingIcon name="check" size={16} /></span>
                </span>
                <span className={styles.name}>{persona.name}</span>
                <small>{persona.relationshipDescription}</small>
              </label>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/**
 * 이용할 페르소나 선택(M_Pick). 무료로 바뀔 때 쓸 페르소나 3개를 고르는 화면이다.
 * 페르소나 잠금 API가 없어서 고른 것은 저장하지 않고 "준비 중" 안내만 띄운다.
 */
export default function PersonaPick() {
  const { personas, loadError, retry } = useActivePersonas();
  const [pickedIds, setPickedIds] = useState(null);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  // 아직 손대지 않았으면 앞에서부터 한도만큼 고른 것으로 본다.
  const checkedIds =
    pickedIds ?? (personas ?? []).slice(0, FREE_PERSONA_LIMIT).map((persona) => persona.personaId);

  const toggle = (personaId) =>
    setPickedIds(
      checkedIds.includes(personaId) ? checkedIds.filter((id) => id !== personaId) : [...checkedIds, personaId],
    );

  let content;
  if (loadError) content = <StatusMessage message={loadError} isError actionLabel="다시 시도" onAction={retry} />;
  else if (!personas) content = <StatusMessage message="불러오는 중이에요." />;
  else if (!personas.length) content = <p className={styles.empty}>아직 만든 페르소나가 없어요</p>;
  else content = <FaceList personas={personas} checkedIds={checkedIds} onToggle={toggle} />;

  return (
    <SubscriptionLayout
      title="페르소나 선택"
      backTo="/my/settings"
      footer={
        <div className={styles.footerActions}>
          <SlideLink to="/my/settings" replace isBack className={styles.secondaryButton}>
            취소
          </SlideLink>
          <button type="button" className={styles.primaryButton} disabled={!checkedIds.length} onClick={() => setIsNoticeOpen(true)}>
            {checkedIds.length ? `${checkedIds.length}명 골랐어요` : "골라 주세요"}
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
