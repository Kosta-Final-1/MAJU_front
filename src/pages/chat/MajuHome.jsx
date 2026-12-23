import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useNavigate } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import { enterChatRoom, getPersonas } from "../../api/chat/chatApi.js";
import ChatIcon from "../../components/chat/ChatIcon.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import PersonaPortrait from "../../components/image/PersonaPortrait.jsx";
import { chatError } from "../../utils/chat/chatFormat.js";
import { PREVIEW_PERSONAS } from "../../utils/chat/chatPreview.js";
import useMySubscription from "../../hooks/subscription/useMySubscription.js";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";
import styles from "./MajuHome.module.css";

// 새로 만들기는 카톡 대화가 있는지 묻는 만들기 시작 화면부터 간다.
const NEW_PERSONA_PATH = "/personas/new/start";
// 원 궤도에는 유료 칸까지 5칸을 놓는다. 쓸 수 있는 칸 수는 구독 상태의 한도(무료 3·구독 5)다.
const TOTAL_SLOT_COUNT = 5;
// 미리보기(/dev/maju)는 API를 부르지 않아서 무료 회원으로 보여 준다.
const PREVIEW_LIMIT = 3;

/** 원 궤도에 놓을 칸. 페르소나 다음에 한도가 남으면 "+" 칸 하나, 나머지는 잠긴 칸(null)으로 채운다. */
const buildSlots = (personas, limit) => {
  const slots = [...personas];
  if (personas.length < limit) slots.push({ isCreate: true, personaId: "create" });
  while (slots.length < TOTAL_SLOT_COUNT) slots.push(null);
  return slots;
};

// 페르소나를 좌우로 고른 뒤 기본 채팅방으로 입장하는 마주하기 화면이다.
export default function MajuHome({ isPreview = false }) {
  const navigate = useNavigate();
  const isSignedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);
  const subscriptionState = useMySubscription(!isPreview && isSignedIn);
  const personaLimit = isPreview ? PREVIEW_LIMIT : subscriptionState.personaLimit;
  const isPaid = !isPreview && subscriptionState.isPaid;
  const [personas, setPersonas] = useState(isPreview ? PREVIEW_PERSONAS : []);
  const [index, setIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(!isPreview);
  const [isEntering, setIsEntering] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  // 목록을 받지 못했는지. 대화방 입장 실패와 구분해야 해서 error와 따로 둔다.
  const [hasLoadError, setHasLoadError] = useState(false);
  // 첫 페르소나 안내 팝업(E01)을 "나중에"로 닫았는지.
  const [isFirstGuideClosed, setIsFirstGuideClosed] = useState(false);
  // 만들기 화면으로 간다. 미리보기(/dev/maju)는 실제 API를 쓰지 않는 화면이라 이동하지 않는다.
  // 생성 한도 팝업(E02)을 열었는지. 한도(무료 3·구독 5)를 다 쓰고 "만들기"를 누르면 연다.
  const [isLimitOpen, setIsLimitOpen] = useState(false);
  const goToCreate = () => {
    if (isPreview) {
      setError("미리보기에서는 페르소나를 만들 수 없어요.");
      return;
    }
    if (personas.length >= personaLimit) {
      setIsLimitOpen(true);
      return;
    }
    navigate(NEW_PERSONA_PATH);
  };
  // 톱니를 누르면 고른 페르소나의 설정 화면으로 간다. 미리보기에는 진짜 페르소나가 없어서 막는다.
  const goToSettings = (persona) => {
    if (isPreview) {
      setError("미리보기에서는 설정을 열 수 없어요.");
      return;
    }
    navigate(`/personas/${persona.personaId}/settings`);
  };
  const enterRequest = useRef(null);
  const entering = useRef(false);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "마주하기 | MAJU";
    return () => { document.title = previousTitle; };
  }, []);

  useEffect(() => {
    if (isPreview || !isSignedIn) return;
    const controller = new AbortController();
    getPersonas(controller.signal).then((items) => {
      if (controller.signal.aborted) return;
      setPersonas(items.filter((item) => item.status === "ACTIVE"));
      setIsLoading(false);
    }).catch((cause) => {
      if (!controller.signal.aborted) { setError(chatError(cause)); setHasLoadError(true); setIsLoading(false); }
    });
    return () => controller.abort();
  }, [isPreview, isSignedIn, attempt]);
  useEffect(() => () => enterRequest.current?.abort(), []);

  const slots = buildSlots(isPreview ? personas.slice(0, 2) : personas, personaLimit);
  // 목록을 잘 받았는데 완성된 페르소나가 없으면 첫 페르소나 안내를 띄운다(미리보기 제외).
  const isFirstGuideOpen = !isPreview && isSignedIn && !isLoading && !hasLoadError
    && personas.length === 0 && !isFirstGuideClosed;
  const selectedIndex = ((index % Math.max(slots.length, 1)) + slots.length) % Math.max(slots.length, 1);
  const selected = slots[selectedIndex];
  const rotation = index - dragOffset / 160;
  const move = (direction) => setIndex((value) => value + direction);
  const resetDrag = () => {
    drag.current = null;
    setDragOffset(0);
    setIsDragging(false);
  };
  const handleEnter = async () => {
    if (!selected || selected.isCreate || entering.current) return;
    if (isPreview) { navigate(`/dev/chat-rooms/${selected.personaId}`); return; }
    entering.current = true;
    setIsEntering(true);
    setError("");
    const controller = new AbortController();
    enterRequest.current = controller;
    try {
      const result = await enterChatRoom(String(selected.personaId), controller.signal);
      if (!controller.signal.aborted) navigate(`/chat-rooms/${result.chatRoomId}`);
    } catch (cause) {
      if (!controller.signal.aborted) setError(chatError(cause));
    } finally {
      entering.current = false;
      if (!controller.signal.aborted) setIsEntering(false);
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}><img src="/img/logo_color.svg" alt="" /><span>Maju</span></div>
        <h1>오늘, 누구와 마주할까요?</h1>
        <p>{isPaid ? "구독" : "무료"} {Math.min(isPreview ? 2 : personas.length, personaLimit)} / {personaLimit} · 가운데를 누르면 바로 대화해요</p>
        {isPreview && <small className={styles.preview}>미리보기 · 예시 데이터</small>}
      </header>
      {!isPreview && !isSignedIn ? (
        <section className={styles.notice}><p>마주하고 싶은 사람을 만나려면 로그인해 주세요.</p>
          <Link to="/login" state={{ fromApp: true }}>로그인</Link></section>
      ) : isLoading ? <p role="status" className={styles.notice}>마주할 사람을 불러오고 있어요.</p>
        : hasLoadError ? <section className={styles.notice}>
          <p>{error}</p>
          <button type="button" onClick={() => {
            setError(""); setHasLoadError(false); setIsLoading(true); setAttempt((v) => v + 1);
          }}>다시 불러오기</button>
        </section> : <>
          <div className={`${styles.carousel} ${isDragging ? styles.dragging : ""}`}
            role="region" aria-label="대화 대상 선택"
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0 || isEntering) return;
              suppressClick.current = false;
              drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
              const target = event.target.closest("button") ?? event.currentTarget;
              target.setPointerCapture(event.pointerId);
              setIsDragging(true);
            }}
            onPointerMove={(event) => {
              if (drag.current?.id !== event.pointerId) return;
              const dx = event.clientX - drag.current.x;
              const dy = event.clientY - drag.current.y;
              if (Math.hypot(dx, dy) > 8) suppressClick.current = true;
              if (slots.length > 1 && Math.abs(dx) > Math.abs(dy)) {
                setDragOffset(Math.max(-160, Math.min(160, dx)));
              }
            }}
            onPointerUp={(event) => {
              if (drag.current?.id !== event.pointerId) return;
              const dx = event.clientX - drag.current.x;
              const dy = event.clientY - drag.current.y;
              if (Math.hypot(dx, dy) > 8) suppressClick.current = true;
              if (slots.length > 1 && Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
                move(dx < 0 ? 1 : -1);
              }
              resetDrag();
            }}
            onPointerCancel={() => { suppressClick.current = true; resetDrag(); }}
            onLostPointerCapture={resetDrag}
            onDragStart={(event) => event.preventDefault()}
            onClickCapture={(event) => {
              if (suppressClick.current) {
                event.preventDefault();
                event.stopPropagation();
                suppressClick.current = false;
              }
            }}
            onKeyDown={(event) => {
              if (["Enter", " "].includes(event.key)) suppressClick.current = false;
              if (slots.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
              event.preventDefault();
              move(event.key === "ArrowRight" ? 1 : -1);
            }}>
            <div className={styles.orbitTrack} aria-hidden="true" />
            {slots.map((persona, position) => {
              // 각 사진이 같은 원 궤도를 돌며 앞쪽에서 커지고 뒤쪽에서 작아진다.
              const angle = slots.length > 1 ? (rotation - position) * (360 / slots.length) : 0;
              const depth = (Math.cos(angle * Math.PI / 180) + 1) / 2;
              const isSelected = position === selectedIndex;
              return (
                <div key={persona?.personaId ?? `locked-${position}`} className={styles.orbitSlot}
                  style={{ "--orbit-angle": `${angle}deg`, "--counter-angle": `${-angle}deg`,
                    "--orbit-scale": 0.58 + depth * 0.42, opacity: 0.35 + depth * 0.65,
                    zIndex: Math.round(depth * 100) }}>
                  {persona && !persona.isCreate ? <button type="button" className={styles.portrait} disabled={isEntering}
                    tabIndex={isSelected ? 0 : -1} aria-describedby="persona-drag-hint"
                    aria-label={isSelected ? `${persona.name}와 대화하기` : `${persona.name} 선택`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (isSelected) handleEnter();
                      else {
                        const count = slots.length;
                        let distance = (position - selectedIndex + count) % count;
                        if (distance > count / 2) distance -= count;
                        move(distance);
                      }
                    }}>
                    <PersonaPortrait imageId={persona.imageId} src={persona.image} name={persona.name} />
                    {isPreview && position < 2 && <span className={styles.unread} aria-hidden="true">{position + 1}</span>}
                  </button> : <button type="button" className={`${styles.portrait} ${styles.lockedPortrait}`}
                    tabIndex={isSelected ? 0 : -1} aria-describedby="persona-drag-hint"
                    aria-label={persona?.isCreate ? "새 페르소나 만들기 선택" : "잠긴 페르소나 슬롯"} aria-pressed={isSelected}
                    onClick={() => {
                      if (isSelected) {
                        // 가운데 온 "+" 칸은 만들기로, 잠긴 칸은 구독 관리로 간다.
                        if (persona?.isCreate) goToCreate();
                        else if (!isPreview) navigate(SUBSCRIPTION_PATH);
                        return;
                      }
                      const count = slots.length;
                      let distance = (position - selectedIndex + count) % count;
                      if (distance > count / 2) distance -= count;
                      move(distance);
                    }}>
                    {persona?.isCreate ? <span>+</span> : <ChatIcon name="lock" size={30} />}
                  </button>}
                </div>
              );
            })}
            {selected && !selected.isCreate && <button type="button" className={styles.settings}
              aria-label={`${selected.name} 설정`} onClick={() => goToSettings(selected)}>
              <ChatIcon name="settings" size={20} />
            </button>}
          </div>
          <section className={styles.persona} aria-live="polite">
            <p id="persona-drag-hint" className={styles.dragHint}>
              {slots.length > 1 ? "사진을 좌우로 돌려 대상을 골라 주세요." : "사진을 누르면 대화를 시작해요."}
            </p>
            <h2>{selected?.isCreate ? "새로운 마주하기" : selected?.name ?? "잠긴 슬롯"}</h2>
            <p>{selected?.isCreate ? "마주하고 싶은 사람을 만들어 보세요" : selected ? `${selected.relationshipDescription || "나의 페르소나"} · 오늘 꺼내볼 기억이 있어요` : "아직 대화할 수 없는 슬롯이에요"}</p>
            <button className={styles.create} type="button"
              onClick={goToCreate}>
              + 페르소나 만들기
            </button>
            {error && <p role="alert">{error}</p>}
          </section>
        </>}
      <footer className={styles.footer}><Link to="/my" aria-label="마이로 넘기기"><ChatIcon name="back" size={14} />My</Link></footer>
      {isFirstGuideOpen && (
        <ConfirmDialog
          title="아직 마주할 사람이 없어요"
          message="첫 페르소나를 만들면 여기서 바로 대화할 수 있어요."
          cancelLabel="나중에"
          confirmLabel="첫 페르소나 만들기"
          onCancel={() => setIsFirstGuideClosed(true)}
          onConfirm={goToCreate}
        />
      )}
      {isLimitOpen && (
        <ConfirmDialog
          title="더 만들 수 없어요"
          message={isPaid
            ? `구독으로 만들 수 있는 페르소나 ${personaLimit}개를 모두 썼어요.`
            : `무료로는 페르소나를 ${personaLimit}개까지 만들 수 있어요. 지금 ${personas.length} / ${personaLimit}개예요. 유료로 바꾸면 ${TOTAL_SLOT_COUNT}개까지 만들 수 있어요.`}
          cancelLabel="돌아가기"
          confirmLabel={isPaid ? "구독 관리 보기" : "구독 안내 보기"}
          onCancel={() => setIsLimitOpen(false)}
          onConfirm={() => navigate(SUBSCRIPTION_PATH)}
        />
      )}
    </main>
  );
}
