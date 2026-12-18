import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import MajuPopup from "../../components/popup/MajuPopup.jsx";
import PopupPreviewSurface from "../../components/popup/PopupPreviewSurface.jsx";
import { POPUPS, PREVIEW_TRANSITIONS, getPopup } from "../../utils/popup/popupCatalog.js";
import styles from "./PopupGallery.module.css";

const CATEGORIES = ["전체", "상태·확인", "페이지 안 팝업"];

// 목록에 보여 줄 팝업 형태 이름.
const getTypeLabel = (popup) => {
  return popup.variant === "sheet" ? "바텀 시트" : "확인 팝업";
};

// P13에서 고른 상품을 P14 결제 완료 예시에 그대로 보여 준다.
const getReceiptDetails = (choice) => {
  const isYearly = choice === "yearly";
  return [
    ["상품", isYearly ? "유료 12개월" : "유료 1개월"],
    ["금액", isYearly ? "연 00,000원 (미정)" : "월 0,000원 (미정)"],
    ["결제일", "2026.12.18"],
    ["다음 결제일", isYearly ? "2027.12.18" : "2027.01.18"],
  ];
};

// 개발 전용. 직접 URL로 팝업을 공유하고 서버 쓰기 없이 입력·선택·확인 흐름을 살펴본다.
export default function PopupGallery() {
  const [params, setParams] = useSearchParams();
  const [category, setCategory] = useState("전체");
  const [keyword, setKeyword] = useState("");
  const [result, setResult] = useState(null);
  const [previewData, setPreviewData] = useState({});
  const current = getPopup(params.get("popup"));
  const visible = POPUPS.filter(
    (popup) =>
      (category === "전체" || popup.category === category) &&
      `${popup.id} ${popup.title}`.includes(keyword.trim()),
  );

  useEffect(() => {
    const previous = document.title;
    document.title = "팝업 미리보기 | MAJU";
    return () => {
      document.title = previous;
    };
  }, []);

  const openPopup = (id, data = {}) => {
    setResult(null);
    setPreviewData(data);
    setParams({ popup: id });
  };

  return (
    <main className={styles.gallery}>
      <aside className={`${styles.catalog} ${current ? styles.mobileHidden : ""}`}>
        <header>
          <Link to="/dev/maju">〈 마주하기</Link>
          <span>MAJU-157</span>
        </header>
        <h1>
          상태·확인과
          <br />
          페이지 안 팝업
        </h1>
        <p className={styles.description}>
          최신 와이어프레임 · {POPUPS.length}종
          <br />
          실제 권한·결제·삭제를 실행하지 않는 미리보기예요.
        </p>
        <label className={styles.search}>
          팝업 찾기
          <input
            value={keyword}
            placeholder="코드 또는 제목 검색"
            onChange={(event) => setKeyword(event.target.value)}
          />
        </label>
        <div className={styles.filters} role="group" aria-label="팝업 분류">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <nav aria-label="팝업 목록">
          {visible.map((popup) => (
            <button
              key={popup.id}
              type="button"
              onClick={() => openPopup(popup.id)}
              aria-current={current?.id === popup.id ? "page" : undefined}
            >
              <span>{popup.id}</span>
              <strong>{popup.title}</strong>
              <small>{getTypeLabel(popup)}</small>
            </button>
          ))}
          {!visible.length && <p>일치하는 팝업이 없어요.</p>}
        </nav>
      </aside>
      <section className={styles.preview} aria-label="선택한 팝업 미리보기">
        {current ? (
          <Preview
            key={current.id}
            popup={current}
            result={result}
            setResult={setResult}
            previewData={previewData}
            onBack={() => setParams({})}
            onNavigate={openPopup}
          />
        ) : (
          <div className={styles.welcome}>
            <img src="/img/logo_color.svg" alt="MAJU" />
            <h2>어떤 화면을 볼까요?</h2>
            <p>목록에서 팝업을 골라 주세요.</p>
            {params.get("popup") && (
              <p role="alert">없는 팝업 코드예요. 목록에서 다시 골라 주세요.</p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function Preview({ popup, result, setResult, previewData, onBack, onNavigate }) {
  const [isOpen, setIsOpen] = useState(true);
  const reopenButton = useRef(null);

  useEffect(() => {
    if (!isOpen) reopenButton.current?.focus();
  }, [isOpen]);

  // 시연 흐름이 있는 버튼은 다음 팝업으로, 나머지는 결과만 표시하고 닫는다.
  const handleAction = (action, values) => {
    if (action === "confirm" && popup.id === "P13") {
      onNavigate("P14", { details: getReceiptDetails(values.choice) });
      return;
    }
    if (action === "confirm" && PREVIEW_TRANSITIONS[popup.id]) {
      onNavigate(PREVIEW_TRANSITIONS[popup.id]);
      return;
    }
    if (action === "failure") {
      onNavigate("P15");
      return;
    }
    setResult({
      id: popup.id,
      action,
      text: values.text,
      choice: values.choice,
      fileName: values.file?.name,
      reason: values.reason,
    });
    setIsOpen(false);
  };

  return (
    <>
      <div className={styles.previewToolbar}>
        <button type="button" onClick={onBack}>
          〈 목록
        </button>
        <span>
          {popup.id} · {popup.category}
        </span>
        <button ref={reopenButton} type="button" onClick={() => setIsOpen(true)}>
          다시 열기
        </button>
      </div>
      <PopupPreviewSurface scene={popup.scene}>
        {result && (
          <div className={styles.result} role="status">
            <h2>
              {result.action === "cancel" ? "취소 동작을 확인했어요" : "버튼 동작을 확인했어요"}
            </h2>
            <p>실제 데이터는 저장·삭제·결제하지 않았어요.</p>
            {result.text && <p>입력: {result.text}</p>}
            {result.choice && <p>선택: {result.choice}</p>}
            {result.fileName && <p>선택 파일: {result.fileName}</p>}
            {result.reason && <p>사유: {result.reason}</p>}
          </div>
        )}
      </PopupPreviewSurface>
      {isOpen && (
        <MajuPopup
          id={popup.id}
          data={previewData}
          isPreview
          onClose={() => setIsOpen(false)}
          onAction={handleAction}
        />
      )}
    </>
  );
}
