import { useEffect, useState } from "react";
import { getPersonas } from "../../api/chat/chatApi.js";
import chipStyles from "../persona/CategoryChipGroup.module.css";
import styles from "./Memory.module.css";

/**
 * 나의 날을 챙겨줄 페르소나를 고른다. selected가 빈 배열이면 "모두"다.
 * 페르소나를 하나씩 다 고르면 "모두"와 같아서 빈 배열로 되돌린다. 와이어프레임의 동작과 같다.
 */
export default function PersonaTargetPicker({ selected, onChange }) {
  const [personas, setPersonas] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getPersonas(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setPersonas(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!controller.signal.aborted) setHasError(true);
      });
    return () => controller.abort();
  }, []);

  // 고른 페르소나를 켜고 끈다. id는 서버가 숫자로 받아서 숫자로 맞춘다.
  const toggle = (personaId) => {
    const id = Number(personaId);
    const next = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
    onChange(personas && next.length === personas.length ? [] : next);
  };

  const chipClass = (isOn) => (isOn ? chipStyles.chipSelected : chipStyles.chip);

  return (
    <div>
      <p className={styles.label}>챙겨줄 페르소나</p>
      {hasError ? (
        <p className={styles.hint}>페르소나 목록을 불러오지 못해서 모든 페르소나가 챙겨요.</p>
      ) : (
        <div className={chipStyles.chips}>
          <button
            type="button"
            className={chipClass(selected.length === 0)}
            aria-pressed={selected.length === 0}
            onClick={() => onChange([])}
          >
            모두
          </button>
          {(personas ?? []).map((persona) => {
            const isOn = selected.includes(Number(persona.personaId));
            return (
              <button
                key={persona.personaId}
                type="button"
                className={chipClass(isOn)}
                aria-pressed={isOn}
                onClick={() => toggle(persona.personaId)}
              >
                {persona.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
