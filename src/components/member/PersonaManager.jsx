import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";
import SettingIcon from "../common/SettingIcon.jsx";
import SlideLink from "../common/SlideLink.jsx";
import { movePhotoToPage } from "../common/pageSlide.js";
import PersonaPortrait from "../image/PersonaPortrait.jsx";
import styles from "./PersonaManager.module.css";

// 유료로 쓸 수 있는 칸 수. 지금 한도가 이보다 작으면 더 열 수 있다고 알려 준다.
const TOTAL_SLOT_COUNT = 5;

// 마지막으로 연 페르소나. 설정에서 돌아올 때 사진이 그 얼굴 자리로 돌아오게 이 화면 밖에 둔다.
const lastOpened = { personaId: null };

/** 나의 페르소나 칸이다. 얼굴을 누르면 그 사람의 설정으로 가고, 얼굴이 많으면 좌우로 넘겨 본다. */
export default function PersonaManager({ personas, limit }) {
  const navigate = useNavigate();
  const [openedId, setOpenedId] = useState(() => lastOpened.personaId);
  const facesRef = useRef(null);
  useEffect(() => { lastOpened.personaId = openedId; }, [openedId]);

  // 돌아왔을 때 마지막으로 연 얼굴이 가려져 있으면 보이는 곳까지 넘긴다.
  useEffect(() => {
    const faces = facesRef.current;
    const slot = faces.querySelector("[data-slide-photo]")?.parentElement;
    if (slot) faces.scrollLeft = slot.offsetLeft - (faces.clientWidth - slot.offsetWidth) / 2;
  }, []);

  const openSettings = (personaId) => {
    setOpenedId(personaId);
    movePhotoToPage(() => navigate(`/personas/${personaId}/settings`, { state: { fromMyPage: true } }));
  };

  return (
    <section>
      <div className={styles.head}>
        <h2>나의 페르소나</h2>
        <span>{limit}명 중 {personas.length}명</span>
      </div>
      <ul ref={facesRef} className={styles.faces}>
        {personas.map((persona) => (
          <li key={persona.personaId}>
            <button type="button" className={styles.slot} aria-label={`${persona.name} 설정`}
              onClick={() => openSettings(persona.personaId)}>
              <span className={styles.face} data-slide-photo={persona.personaId === openedId ? "" : undefined}>
                <PersonaPortrait imageId={persona.imageId} name={persona.name} />
              </span>
              <span className={styles.name}>{persona.name}</span>
            </button>
          </li>
        ))}
        {personas.length < limit && (
          <li>
            <SlideLink to="/personas/new/start" className={styles.slot}>
              <span className={styles.create}><SettingIcon name="plus" size={24} /></span>
              <span className={styles.name}>새로 만들기</span>
            </SlideLink>
          </li>
        )}
        {limit < TOTAL_SLOT_COUNT && (
          <li>
            <SlideLink to={SUBSCRIPTION_PATH} className={styles.slot}
              aria-label={`구독하면 ${TOTAL_SLOT_COUNT}명까지 만들 수 있어요`}>
              <span className={styles.locked}><SettingIcon name="lock" size={22} /></span>
              <span className={styles.name}>{TOTAL_SLOT_COUNT - limit}명 더</span>
            </SlideLink>
          </li>
        )}
      </ul>
    </section>
  );
}
