import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import { enterChatRoom, getPersonas } from "../../api/chat/chatApi.js";
import PersonaUniverse from "../../components/chat/PersonaUniverse.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import SlideLink from "../../components/common/SlideLink.jsx";
import { slideToPage } from "../../components/common/pageSlide.js";
import { chatError } from "../../utils/chat/chatFormat.js";
import { PREVIEW_PERSONAS } from "../../utils/chat/chatPreview.js";
import useMySubscription from "../../hooks/subscription/useMySubscription.js";
import { SUBSCRIPTION_PATH } from "../../utils/subscription/subscriptionPlans.js";
import paneStyles from "../../components/scene/GlassPane.module.css";
import styles from "./MajuHome.module.css";

// 새로 만들기는 카톡 대화가 있는지 묻는 만들기 시작 화면부터 간다.
const NEW_PERSONA_PATH = "/personas/new/start";
// 행성 둘레에는 유료 칸까지 5칸을 놓는다. 쓸 수 있는 칸 수는 구독 상태의 한도(무료 3·구독 5)다.
const TOTAL_SLOT_COUNT = 5;
// 미리보기(/dev/maju)는 API를 부르지 않아서 무료 회원으로 보여 준다.
const PREVIEW_LIMIT = 3;

/** 행성 둘레에 놓을 칸. 페르소나 다음에 한도가 남으면 "+" 칸 하나, 나머지는 잠긴 칸으로 채운다. */
const buildSlots = (personas, limit) => {
  const slots = personas.map((persona) => ({
    key: String(persona.personaId),
    kind: "persona",
    personaId: persona.personaId,
    imageId: persona.imageId,
    image: persona.image,
    name: persona.name,
    label: persona.relationshipDescription,
    text: persona.relationshipDescription || "나의 페르소나",
    action: "마주하기",
  }));
  if (personas.length < limit) {
    slots.push({ key: "create", kind: "create", name: "추가하기",
      text: "마주하고 싶은 사람을 만들어 보세요", action: "페르소나 만들기" });
  }
  while (slots.length < TOTAL_SLOT_COUNT) {
    slots.push({ key: `locked-${slots.length}`, kind: "locked", name: "잠김",
      text: "구독하면 새 페르소나를 만들 수 있어요", action: "구독 알아보기" });
  }
  return slots;
};

// 행성을 걸으며 페르소나를 고른 뒤 기본 채팅방으로 입장하는 마주하기 화면이다.
export default function MajuHome({ isPreview = false }) {
  const navigate = useNavigate();
  // 완성 화면에서 반투명 창에 덮인 채 넘어왔는지.
  const isArriving = useLocation().state?.fromCreated === true;
  const isSignedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);
  const subscriptionState = useMySubscription(!isPreview && isSignedIn);
  const personaLimit = isPreview ? PREVIEW_LIMIT : subscriptionState.personaLimit;
  const isPaid = !isPreview && subscriptionState.isPaid;
  const [personas, setPersonas] = useState(isPreview ? PREVIEW_PERSONAS : []);
  const [isLoading, setIsLoading] = useState(!isPreview);
  const [isEntering, setIsEntering] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  // 목록을 받지 못했는지. 대화방 입장 실패와 구분해야 해서 error와 따로 둔다.
  const [hasLoadError, setHasLoadError] = useState(false);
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
    slideToPage(() => navigate(NEW_PERSONA_PATH));
  };
  // 톱니를 누르면 고른 페르소나의 설정 화면으로 간다. 미리보기에는 진짜 페르소나가 없어서 막는다.
  const goToSettings = (persona) => {
    if (isPreview) {
      setError("미리보기에서는 설정을 열 수 없어요.");
      return;
    }
    slideToPage(() => navigate(`/personas/${persona.personaId}/settings`));
  };
  const enterRequest = useRef(null);
  const entering = useRef(false);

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
  const handleEnter = async (selected) => {
    if (entering.current) return;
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

  // 아래 버튼: 페르소나는 대화로, "+" 칸은 만들기로, 잠긴 칸은 구독으로 간다.
  const handleAction = (slot) => {
    if (slot.kind === "persona") handleEnter(slot);
    // 한도를 다 썼으면 만들 수 없는 이유(E02)를 먼저 알려 준다.
    else if (slot.kind === "create" || personas.length >= personaLimit) goToCreate();
    else if (!isPreview) slideToPage(() => navigate(SUBSCRIPTION_PATH));
  };

  if (!isPreview && !isSignedIn) {
    return (
      <main className={styles.message}>
        <h1>오늘, 누구와 마주할까요?</h1>
        <p>마주하고 싶은 사람을 만나려면 로그인해 주세요.</p>
        <div className={styles.actions}>
          <SlideLink to="/login" state={{ fromApp: true }} className={styles.primary}>로그인</SlideLink>
          <SlideLink to="/start" isBack className={styles.secondary}>돌아가기</SlideLink>
        </div>
      </main>
    );
  }
  if (hasLoadError) {
    return (
      <main className={styles.message}>
        <h1>마주할 사람을 불러오지 못했어요</h1>
        <p role="alert">{error}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => {
            setError(""); setHasLoadError(false); setIsLoading(true); setAttempt((v) => v + 1);
          }}>다시 불러오기</button>
          <SlideLink to="/my/settings" className={styles.secondary}>마이페이지</SlideLink>
        </div>
      </main>
    );
  }

  // 칸 수가 나중에 바뀌면 우주를 다시 그려야 해서, 구독 상태까지 받은 뒤에 연다.
  const isWaiting = isLoading
    || (!isPreview && !subscriptionState.subscription && !subscriptionState.loadError);
  return (
    <main className={styles.page}>
      <h1 className={styles.srOnly}>
        오늘, 누구와 마주할까요? {isPaid ? "구독" : "무료"} {personaLimit}명 중 {Math.min(personas.length, personaLimit)}명
      </h1>
      {isWaiting ? (
        <>
          <p role="status" className={isArriving ? styles.srOnly : styles.loading}>마주할 사람을 불러오고 있어요.</p>
          {isArriving && <div className={paneStyles.cover} />}
        </>
      ) : (
        <PersonaUniverse
          key={slots.map((slot) => slot.key).join()}
          slots={slots}
          isBusy={isEntering}
          error={error}
          onAction={handleAction}
          onSettings={goToSettings}
          isArriving={isArriving}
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
          onConfirm={() => slideToPage(() => navigate(SUBSCRIPTION_PATH))}
        />
      )}
    </main>
  );
}
