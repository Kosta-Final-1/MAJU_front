import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Member.module.css";
import interestStyles from "./Interests.module.css";

const INTERESTS = ["여행하기", "운동하기", "요리하기", "영화/OTT 보기", "음악 듣기", "독서하기"];
const DEFAULT_SETTINGS = { interests: [], start: 12, end: 18, isDisabled: false };

export default function Interests({ memberId }) {
  const navigate = useNavigate();
  const storageKey = `maju.interests.${memberId}`;
  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey)) ?? DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [error, setError] = useState("");

  function handleInterestChange(interest, isChecked) {
    setSettings((previous) => ({
      ...previous,
      interests: isChecked
        ? [...previous.interests, interest]
        : previous.interests.filter((value) => value !== interest),
    }));
  }

  function handleTimeChange(event) {
    const { name, value } = event.target;
    setSettings((previous) => ({ ...previous, [name]: Number(value) }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(settings));
      navigate("/my", { replace: true });
    } catch {
      setError("이 브라우저에서 변경사항을 저장하지 못했어요.");
    }
  }

  return (
    <form className={interestStyles.form} onSubmit={handleSubmit}>
      <h2>무엇을 좋아하세요?</h2>
      <fieldset>
        <legend>나의 관심사 <small>(복수 선택 가능)</small></legend>
        <div className={interestStyles.options}>
          {INTERESTS.map((interest) => (
            <label key={interest}>
              <input
                type="checkbox"
                checked={settings.interests.includes(interest)}
                onChange={(event) => handleInterestChange(interest, event.target.checked)}
              />
              <span>{interest}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={settings.isDisabled}>
        <legend>선톡 시간대 설정</legend>
        <p className={interestStyles.time}>
          {settings.start}시 ~ {settings.end}시
        </p>
        <label className={interestStyles.range}>
          시작 시간
          <input
            type="range" name="start" min={0} max={settings.end - 1}
            value={settings.start} onChange={handleTimeChange}
            aria-valuetext={`${settings.start}시`}
          />
        </label>
        <label className={interestStyles.range}>
          종료 시간
          <input
            type="range" name="end" min={settings.start + 1} max={24}
            value={settings.end} onChange={handleTimeChange}
            aria-valuetext={`${settings.end}시`}
          />
        </label>
      </fieldset>
      <label className={interestStyles.optOut}>
        <input
          type="checkbox"
          checked={settings.isDisabled}
          onChange={(event) => {
            const isDisabled = event.target.checked;
            setSettings((previous) => ({ ...previous, isDisabled }));
          }}
        />
        선톡 받지 않기
      </label>
      <small>설정은 현재 탭에만 저장됩니다. 선톡 발송에는 아직 적용되지 않습니다.</small>
      {error && <p role="alert">{error}</p>}
      <div className={interestStyles.actions}>
        <Link to="/my">취소</Link>
        <button className={styles.action} type="submit">변경사항 저장</button>
      </div>
    </form>
  );
}
