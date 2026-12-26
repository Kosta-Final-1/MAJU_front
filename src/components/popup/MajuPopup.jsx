import { useId, useRef, useState } from "react";
import PopupDialog from "../common/PopupDialog.jsx";
import { AVATARS, getPopup } from "../../utils/popup/popupCatalog.js";
import PopupFields from "./PopupFields.jsx";
import styles from "./MajuPopup.module.css";

const PREVIEW_PHOTOS = [
  { id: "bench", src: "/img/haru_bench.webp", caption: "벤치에서 쉬던 날" },
  { id: "profile", src: "/img/haru_profile.png", caption: "함께 산책하던 날" },
  { id: "memory", src: "/img/onboard_b.png", caption: "기억하고 싶은 순간" },
];
const SUCCESS_POPUP_IDS = ["P14", "P18"];
const CHOICE_KINDS = ["photos", "files"];
const INITIAL_STATE = {
  value: "",
  choice: "",
  agreed: false,
  file: null,
  reason: "",
  fileError: "",
};

// 팝업 종류별로 확인 버튼을 누를 수 있는지 판단한다.
const getIsValid = (kind, state) => {
  if (kind === "input") return !!state.value.trim();
  if (CHOICE_KINDS.includes(kind)) return !!state.choice && !state.fileError;
  if (kind === "plans") return !!state.choice && state.agreed;
  if (kind === "refund") {
    return !!state.reason && (state.reason !== "기타" || !!state.value.trim());
  }
  return true;
};

// 위험 동작은 danger, 완료 안내는 success 표시를 쓴다.
const getTone = (popup) => {
  if (popup.danger) return "danger";
  return SUCCESS_POPUP_IDS.includes(popup.id) ? "success" : "normal";
};

// callback에 선택값만 전달한다. 서버 저장·권한 요청·결제 완료는 이 컴포넌트에서 추정하지 않는다.
export default function MajuPopup({
  id,
  data = {},
  isPreview = false,
  isBusy = false,
  error = "",
  onClose,
  onAction,
}) {
  const popup = getPopup(id);
  if (!popup) return null;
  return (
    <PopupContent
      key={id}
      popup={popup}
      data={data}
      isPreview={isPreview}
      isBusy={isBusy}
      error={error}
      onClose={onClose}
      onAction={onAction}
    />
  );
}

function PopupContent({ popup, data, isPreview, isBusy, error, onClose, onAction }) {
  const [state, setState] = useState(INITIAL_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState("");
  const lock = useRef(false);
  const formId = useId();
  const photos = data.photos ?? (isPreview ? PREVIEW_PHOTOS : []);
  const busy = isBusy || isSubmitting;
  const { kind } = popup;
  const isValid = getIsValid(kind, state);
  const message = state.fileError || error || localError;

  // 사진 선택에서 고른 사진·아바타를 찾는다. 고르지 않았으면 null.
  const getSelectedPhoto = () =>
    state.choice.startsWith("photo-") ? photos[Number(state.choice.slice(6))] : null;

  const getSelectedAvatar = () =>
    state.choice.startsWith("avatar-") ? AVATARS[Number(state.choice.slice(7))] : null;

  const handleAction = async (action) => {
    if (busy || lock.current) return;
    if (action === "cancel" && !onAction) {
      onClose();
      return;
    }
    if (!onAction || (action === "confirm" && !isValid)) return;
    lock.current = true;
    setIsSubmitting(true);
    setLocalError("");
    try {
      await onAction(action, {
        popupId: popup.id,
        text: state.value.trim(),
        choice: state.choice,
        agreed: state.agreed,
        file: state.file,
        reason: state.reason,
        photo: getSelectedPhoto(),
        avatar: getSelectedAvatar(),
      });
    } catch {
      setLocalError("요청을 처리하지 못했어요. 입력한 내용을 확인하고 다시 시도해 주세요.");
    } finally {
      lock.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleAction("confirm");
  };

  const footer = (
    <>
      <div className={styles.actions}>
        {popup.cancel && (
          <button type="button" disabled={busy} onClick={() => handleAction("cancel")}>
            {popup.cancel}
          </button>
        )}
        <button
          form={formId}
          type="submit"
          className={popup.danger ? styles.destructive : styles.primary}
          disabled={busy || !isValid || !onAction}
        >
          {busy ? "처리 중…" : (data.confirmLabel ?? popup.confirm)}
        </button>
      </div>
      {kind === "plans" && isPreview && (
        <button
          type="button"
          disabled={busy}
          className={styles.demoLink}
          onClick={() => handleAction("failure")}
        >
          결제 실패 화면 보기 (시연용)
        </button>
      )}
    </>
  );

  return (
    <PopupDialog
      title={data.title ?? popup.title}
      description={data.description ?? popup.description}
      variant={popup.variant}
      tone={getTone(popup)}
      isBusy={busy}
      previewLabel={isPreview ? "화면 미리보기 · 실제 처리는 하지 않아요" : undefined}
      dismissOnBackdrop={popup.variant !== "center" && popup.kind !== "plans"}
      onClose={onClose}
      footer={footer}
      look="light"
    >
      <form id={formId} className={styles.form} onSubmit={handleSubmit}>
        <fieldset disabled={busy} className={styles.fields}>
          <legend className={styles.srOnly}>{popup.title}</legend>
          <PopupFields
            popup={popup}
            data={data}
            state={state}
            setState={setState}
            photos={photos}
            isPreview={isPreview}
          />
        </fieldset>
        {message && (
          <p role="alert" className={styles.error}>
            {message}
          </p>
        )}
      </form>
    </PopupDialog>
  );
}
