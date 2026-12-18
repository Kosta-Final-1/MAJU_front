import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Member.module.css";
import interestStyles from "./Interests.module.css";

// TODO 추후에 등록하는 api연동하기

const INTERESTS = ["여행하기", "운동하기", "요리하기", "영화/OTT 보기", "음악 듣기", "독서하기"];
const DEFAULT_SETTINGS = { interests: [], start: 12, end: 18, isDisabled: false };
const HOURS_PER_DAY = 24;
const TIME_MARKS = [0, 6, 12, 18, 24];

const formatHour = (hour) => {
  if (hour === 24) return "밤 12시";
  if (hour === 12) return "낮 12시";
  return hour < 12 ? `오전 ${hour || 12}시` : `오후 ${hour - 12}시`;
};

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
  const [input, setInput] = useState("");
  const [interestError, setInterestError] = useState("");
  const [error, setError] = useState("");
  const availableInterests = [...new Set([...INTERESTS, ...settings.interests])];

  const handleInterestChange = (interest, isChecked) => {
    setInterestError("");
    setSettings((previous) => ({
      ...previous,
      interests: isChecked
        ? [...new Set([...previous.interests, interest])]
        : previous.interests.filter((value) => value !== interest),
    }));
  };

  const handleAddInterest = () => {
    const interest = input.trim().replace(/\s+/g, " ");
    if (!interest) {
      setInterestError("관심사를 입력해 주세요.");
      return;
    }
    if (settings.interests.some((value) => value.toLowerCase() === interest.toLowerCase())) {
      setInterestError("이미 추가한 관심사예요.");
      return;
    }

    const preset = INTERESTS.find((value) => value.toLowerCase() === interest.toLowerCase());
    handleInterestChange(preset ?? interest, true);
    setInput("");
  };

  const handleTimeChange = (event) => {
    const { name, value } = event.target;
    const hour = Number(value);
    setSettings((previous) => {
      if (name === "start") return { ...previous, start: Math.min(hour, previous.end - 1) };
      return { ...previous, end: Math.max(hour, previous.start + 1) };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (input.trim()) {
      setInterestError("입력한 관심사를 추가한 뒤 저장해 주세요.");
      return;
    }
    const interestSettingsData = {
      interests: settings.interests,
      start: settings.start,
      end: settings.end,
      isDisabled: settings.isDisabled,
    };

    try {
      sessionStorage.setItem(storageKey, JSON.stringify(interestSettingsData));
      navigate("/my", { replace: true });
    } catch {
      setError("이 브라우저에서 변경사항을 저장하지 못했어요.");
    }
  };

  return (
    <form className={interestStyles.form} onSubmit={handleSubmit}>
      <section className={interestStyles.section} aria-labelledby="interest-title">
        <h2 id="interest-title">무엇을 좋아하세요?</h2>
        <fieldset>
          <legend>
            나의 관심사 <small>(복수 선택 가능)</small>
          </legend>
          <div className={interestStyles.options}>
            {availableInterests.map((interest) => (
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
        <div className={interestStyles.custom}>
          <label htmlFor="custom-interest">직접 입력</label>
          <div>
            <input
              id="custom-interest"
              value={input}
              placeholder="관심사를 입력해 주세요"
              maxLength={20}
              aria-invalid={Boolean(interestError)}
              aria-describedby={interestError ? "interest-error" : undefined}
              onChange={(event) => {
                setInput(event.target.value);
                setInterestError("");
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                event.preventDefault();
                handleAddInterest();
              }}
            />
            <button type="button" onClick={handleAddInterest}>
              추가
            </button>
          </div>
          {interestError && (
            <small id="interest-error" role="alert">
              {interestError}
            </small>
          )}
        </div>
      </section>
      <section className={interestStyles.section} aria-labelledby="message-time-title">
        <h2 id="message-time-title">선톡 시간대 설정</h2>
        <fieldset
          className={interestStyles.timeline}
          disabled={settings.isDisabled}
          aria-labelledby="message-time-title"
        >
          <p className={interestStyles.time}>
            {formatHour(settings.start)} ~ {formatHour(settings.end)}
          </p>
          <div
            className={interestStyles.slider}
            style={{
              "--start": `${(settings.start / HOURS_PER_DAY) * 100}%`,
              "--end": `${(settings.end / HOURS_PER_DAY) * 100}%`,
            }}
          >
            <div className={interestStyles.track} aria-hidden="true" />
            <input
              type="range"
              name="start"
              min={0}
              max={HOURS_PER_DAY}
              value={settings.start}
              onChange={handleTimeChange}
              aria-label="선톡 시작 시간"
              aria-valuetext={formatHour(settings.start)}
            />
            <input
              type="range"
              name="end"
              min={0}
              max={HOURS_PER_DAY}
              value={settings.end}
              onChange={handleTimeChange}
              aria-label="선톡 종료 시간"
              aria-valuetext={formatHour(settings.end)}
            />
          </div>
          <div className={interestStyles.marks} aria-hidden="true">
            {TIME_MARKS.map((hour) => (
              <span key={hour}>{hour}시</span>
            ))}
          </div>
          <small className={interestStyles.hint}>이 시간 사이에 페르소나가 먼저 말을 걸어요.</small>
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
      </section>
      <small>설정은 현재 탭에 저장됩니다. 선톡 발송에는 아직 적용되지 않습니다.</small>
      {error && <p role="alert">{error}</p>}
      <div className={interestStyles.actions}>
        <Link to="/my">취소</Link>
        <button className={styles.action} type="submit">
          변경사항 저장
        </button>
      </div>
    </form>
  );
}
