import { AVATARS } from "../../utils/popup/popupCatalog.js";
import styles from "./MajuPopup.module.css";

const SAMPLE_FILES = [
  { name: "카카오톡 대화_하루.txt", info: "2.3MB · 어제" },
  { name: "카카오톡 대화_가족방.txt", info: "5.1MB · 3일 전" },
  { name: "카카오톡 대화_하루_이전.txt", info: "840KB · 지난주" },
  { name: "메모_말버릇 정리.txt", info: "12KB · 지난달" },
];
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const REFUND_REASONS = ["단순 변심", "서비스가 기대와 달라요", "중복 결제", "기타"];
const PREVIEW_PLANS = [
  { id: "monthly", name: "유료 1개월", price: "월 0,000원 (미정)" },
  { id: "yearly", name: "유료 12개월", price: "연 00,000원 (미정)" },
];
const PREVIEW_CANCEL_DETAILS = [
  ["이용 중인 상품", "유료 1개월"],
  ["유료 이용 종료일", "2027.01.18"],
  ["무료 전환일", "2027.01.19"],
];
const PREVIEW_PAYMENT_DETAILS = [
  ["상품", "유료 1개월"],
  ["금액", "월 0,000원 (미정)"],
  ["결제일", "2026.12.18"],
];

// 고른 사진 파일의 형식·크기를 확인하고 오류 문구를 돌려준다.
const getImageError = (file) => {
  if (!IMAGE_TYPES.includes(file.type)) return "JPG, PNG, WebP 사진을 골라 주세요.";
  if (file.size > MAX_IMAGE_SIZE) return "사진은 5MB 이하로 골라 주세요.";
  return "";
};

const getTextFileError = (file) =>
  file.name.toLowerCase().endsWith(".txt") ? "" : ".txt 파일을 골라 주세요.";

// 미리보기에서만 쓰는 결제·해지 예시 내역.
const getPreviewDetails = (kind) => {
  if (kind === "cancel") return PREVIEW_CANCEL_DETAILS;
  if (kind === "receipt") return [...PREVIEW_PAYMENT_DETAILS, ["다음 결제일", "2027.01.18"]];
  return PREVIEW_PAYMENT_DETAILS;
};

export function PopupDetails({ rows }) {
  return (
    <dl className={styles.details}>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// 팝업에서 쓰는 입력·선택 UI. 파일은 선택만 하고 자동 업로드하지 않는다.
export default function PopupFields({ popup, data, isPreview, state, setState, photos }) {
  const { kind } = popup;
  const patch = (values) => setState((previous) => ({ ...previous, ...values }));
  const { value, choice, agreed, file, reason } = state;

  // 고른 뒤 입력값을 비워서, 다른 항목을 골랐다가 같은 파일을 다시 골라도 onChange가 실행되게 한다.
  const handleImageChange = (event) => {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (selected) patch({ file: selected, choice: "device", fileError: getImageError(selected) });
  };

  const handleTextFileChange = (event) => {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (selected) {
      patch({ file: selected, choice: "device", fileError: getTextFileError(selected) });
    }
  };

  const handleValueChange = (event) => patch({ value: event.target.value });

  const avatarPicker = (
    <>
      <p className={styles.label}>기본 아바타</p>
      <div className={styles.avatars} role="group" aria-label="기본 아바타 선택">
        {AVATARS.map((avatar, index) => (
          <button
            type="button"
            key={avatar}
            aria-label={`기본 아바타 ${index + 1}`}
            aria-pressed={choice === `avatar-${index}`}
            onClick={() => patch({ choice: `avatar-${index}`, file: null, fileError: "" })}
          >
            {avatar}
          </button>
        ))}
      </div>
      <p className={styles.note}>← 옆으로 밀어서 더 보기 →</p>
    </>
  );

  if (kind === "photos") {
    return (
      <>
        <div className={styles.photoGrid} role="group" aria-label="사진 선택">
          {photos.map((photo, index) => (
            <button
              type="button"
              key={photo.id ?? photo.src}
              aria-label={`사진 ${index + 1}`}
              aria-pressed={choice === `photo-${index}`}
              onClick={() => patch({ choice: `photo-${index}`, file: null, fileError: "" })}
            >
              <img src={photo.src} alt={photo.caption ?? ""} />
              {choice === `photo-${index}` && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
        <label className={styles.filePicker}>
          기기에서 사진 고르기
          <input type="file" accept={IMAGE_TYPES.join(",")} onChange={handleImageChange} />
        </label>
        {file && <p className={styles.note}>{file.name} · 기기에서 선택됨</p>}
        <p className={styles.label}>사진이 없나요? 기본 아바타를 골라요</p>
        {avatarPicker}
      </>
    );
  }

  if (kind === "files") {
    return (
      <>
        {isPreview && (
          <div className={styles.fileList}>
            {SAMPLE_FILES.map((sample) => (
              <label key={sample.name}>
                <input
                  type="radio"
                  name="sample-file"
                  checked={choice === sample.name}
                  onChange={() => patch({ choice: sample.name, file: null, fileError: "" })}
                />
                <span>
                  {sample.name}
                  <small>{sample.info} · 예시</small>
                </span>
              </label>
            ))}
          </div>
        )}
        <label className={styles.filePicker}>
          기기에서 .txt 파일 고르기
          <input type="file" accept=".txt,text/plain" onChange={handleTextFileChange} />
        </label>
        {file && <p className={styles.note}>{file.name}</p>}
        <p className={styles.note}>
          카톡 대화방 › 메뉴 › 대화 내보내기로 .txt 파일을 만들 수 있어요.
        </p>
      </>
    );
  }

  if (kind === "input") {
    return (
      <label className={styles.label}>
        어떤 날인가요?
        <input
          autoFocus
          value={value}
          maxLength={10}
          placeholder="예: 새로운 시작"
          onChange={handleValueChange}
        />
        <span className={styles.counter}>{value.length} / 10</span>
      </label>
    );
  }

  if (kind === "day") {
    return (
      <div className={styles.day}>
        <span className={styles.pill}>{data.dayType ?? "기억일"}</span>
        <h3>{data.name ?? "내 생일"}</h3>
        <p>{data.date ?? "1995년 6월 3일"}</p>
        <span className={styles.pill}>{data.emotion ?? "축하"}</span>
        <blockquote>{data.story ?? "내가 태어난 날이야. 너희에게 축하받고 싶어"}</blockquote>
        <p className={styles.note}>챙겨줄 페르소나 · {data.targets ?? "모든 페르소나"}</p>
      </div>
    );
  }

  if (kind === "plans") {
    const plans = data.plans ?? (isPreview ? PREVIEW_PLANS : []);
    return (
      <>
        <fieldset className={styles.planList}>
          <legend className={styles.label}>이용할 상품</legend>
          {plans.map((plan) => (
            <label key={plan.id}>
              <input
                type="radio"
                name="plan"
                value={plan.id}
                checked={choice === plan.id}
                onChange={() => patch({ choice: plan.id })}
              />
              <span>
                {plan.name}
                <small>{plan.price}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => patch({ agreed: event.target.checked })}
          />
          <span>[필수] 정기결제 이용약관에 동의해요. 다음 결제일에 자동으로 결제돼요.</span>
        </label>
        {isPreview && (
          <p className={styles.note}>
            화면 시연용 선택입니다. 실제 약관 동의나 결제는 처리하지 않아요.
          </p>
        )}
      </>
    );
  }

  if (["receipt", "cancel", "refund"].includes(kind)) {
    const details = data.details ?? (isPreview ? getPreviewDetails(kind) : []);
    return (
      <>
        <PopupDetails rows={details} />
        {kind === "refund" && (
          <label className={styles.label}>
            환불 사유
            <select value={reason} onChange={(event) => patch({ reason: event.target.value })}>
              <option value="">사유를 골라 주세요</option>
              {REFUND_REASONS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            {reason === "기타" && (
              <textarea
                value={value}
                maxLength={500}
                placeholder="환불 사유를 적어 주세요"
                onChange={handleValueChange}
                aria-label="기타 환불 사유"
              />
            )}
          </label>
        )}
      </>
    );
  }

  return null;
}
