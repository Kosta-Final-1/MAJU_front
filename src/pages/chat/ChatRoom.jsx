import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useParams } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import ChatIcon from "../../components/chat/ChatIcon.jsx";
import ChatMessage from "../../components/chat/ChatMessage.jsx";
import AlbumPickSheet from "../../components/album/AlbumPickSheet.jsx";
import BackgroundSheet from "../../components/chat/BackgroundSheet.jsx";
import FeedbackSheet from "../../components/chat/FeedbackSheet.jsx";
import { flyFromInput, flyPhoto, popIn, pushUp } from "../../components/chat/messageMotion.js";
import SlideLink from "../../components/common/SlideLink.jsx";
import PersonaPortrait from "../../components/image/PersonaPortrait.jsx";
import useImageUrl from "../../hooks/image/useImageUrl.js";
import useChatRoom from "../../hooks/chat/useChatRoom.js";
import useChatSearch from "../../hooks/chat/useChatSearch.js";
import { chatDate, isChatId } from "../../utils/chat/chatFormat.js";
import { subjectParticle } from "../../utils/persona/koreanParticle.js";
import styles from "./ChatRoom.module.css";

// 같은 방 안에서 채팅·피드백·검색 상태를 전환한다.
function ChatRoomContent({ roomId, isPreview }) {
  const chat = useChatRoom(roomId, isPreview);
  const search = useChatSearch(roomId, chat.gateway);
  const [isSearching, setIsSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState(null);
  // 의견 안내는 방에 들어왔을 때 한 번만 잠깐 보여준다.
  const [showTip, setShowTip] = useState(true);
  const bottom = useRef(null);
  const composer = useRef(null);
  const pickedPhoto = useRef(null); // 앨범에서 고른 사진. 그 자리에서 대화로 날아간다
  const contentHeight = useRef(0);
  const wasSearching = useRef(false);
  const page = useRef(null);
  const previousLength = useRef(null); // 아직 그리기 전이면 null
  const list = useRef(null);
  const previousScroll = useRef(null);
  const items = isSearching && search.context ? search.context.items : chat.data?.items ?? [];
  const persona = chat.data?.room.persona ?? { name: "페르소나" };
  // 배경을 바꾸면 방을 다시 불러오지 않고 바뀐 번호를 여기 둔다. undefined면 불러온 값을 쓴다.
  const [changedBackgroundId, setChangedBackgroundId] = useState(undefined);
  const [isBackgroundOpen, setIsBackgroundOpen] = useState(false);
  const [isAlbumOpen, setIsAlbumOpen] = useState(false);
  const [isLeavingFirst, setIsLeavingFirst] = useState(false);
  const backgroundId = changedBackgroundId === undefined ? chat.data?.room.backgroundImageId ?? null : changedBackgroundId;
  // 예시 화면은 사진 번호 대신 public 폴더 그림 주소(persona.background)를 쓴다.
  const backgroundUrl = useImageUrl(isPreview ? null : backgroundId, persona.background);
  const lastMessage = chat.data?.items.at(-1);
  // 의견은 맨 마지막에 있는 답장에만 남길 수 있다.
  const lastPersonaId = lastMessage?.senderType === "PERSONA" ? lastMessage.messageId : null;
  const count = chat.data?.items.length ?? 0;
  const isBusy = !!chat.pendingAction;
  const isTyping = chat.pendingAction === "send";
  const isTipVisible = showTip && !isSearching && !!lastPersonaId && lastMessage.sent;
  const hasResults = isSearching && search.results.length > 0;

  useEffect(() => {
    const previousTitle = document.title;
    // 탭 제목은 다른 화면과 같이 "MAJU | 화면 이름" 모양이다.
    document.title = `MAJU | ${persona.name}와 대화`;
    return () => { document.title = previousTitle; };
  }, [persona.name]);

  // 말이 늘면 맨 아래로 내리고, 앞의 말풍선은 밀려 올라가고 새 말풍선은 떠오르게 한다.
  useLayoutEffect(() => {
    const area = list.current;
    if (isSearching) wasSearching.current = true;
    if (!area || isSearching) return;
    const height = bottom.current.offsetTop - (area.firstElementChild?.offsetTop ?? 0);
    const grown = height - contentHeight.current;
    const isFirstLoad = previousLength.current === null;
    const added = count - previousLength.current;
    if (wasSearching.current) {
      // 검색을 닫으면 지금 나누던 대화로 돌아온다.
      wasSearching.current = false;
      area.scrollTop = area.scrollHeight;
    } else if (previousScroll.current) {
      if (isBusy) return;
      area.scrollTop = area.scrollHeight - previousScroll.current.height + previousScroll.current.top;
      previousScroll.current = null;
    } else if (added !== 0) {
      area.scrollTop = area.scrollHeight;
      if (added > 0 && !isFirstLoad) {
        const newRow = area.querySelector("[data-last]");
        pushUp([...area.children].filter((row) => row !== newRow), grown);
        const bubble = newRow?.querySelector("[data-bubble]");
        if (bubble && lastMessage.isLocal) {
          if (pickedPhoto.current) flyPhoto(bubble, pickedPhoto.current, page.current);
          else flyFromInput(bubble, composer.current);
        } else if (bubble) popIn(bubble);
      }
      pickedPhoto.current = null;
    } else if (grown > 0 && area.scrollHeight - grown - area.clientHeight - area.scrollTop < 2) {
      // 맨 아래를 보고 있을 때 답장 후보 버튼 등이 늘어나면 가려지지 않게 따라 내린다.
      area.scrollTop = area.scrollHeight;
    }
    contentHeight.current = height;
    previousLength.current = count;
  }, [count, isSearching, isBusy, lastMessage]);

  // 말을 보내면 첫 대화 안내는 위로 사라지고, 떠 있던 의견 안내도 거둔다.
  const leaveOpening = () => {
    if (!count) setIsLeavingFirst(true);
    if (isTipVisible) setShowTip(false);
  };
  const handleSend = async (event) => {
    event.preventDefault();
    if (!draft.trim() || draft.length > 4000 || isBusy) return;
    // 보낸 말은 바로 대화에 올라가므로 입력창을 먼저 비운다. 실패하면 새로 쓴 글이 없을 때만 되돌린다.
    const text = draft;
    setDraft("");
    leaveOpening();
    const sent = await chat.send(text);
    if (!sent) setDraft((current) => current || text);
  };
  // 앨범에서 고른 사진을 보낸다. 창은 스스로 닫혀서 답장을 기다리는 동안 대화가 보인다.
  const handleSendPhoto = async (imageId, element) => {
    if (isBusy) return;
    pickedPhoto.current = element;
    leaveOpening();
    await chat.send(null, imageId);
  };
  const handleCloseSearch = () => { setIsSearching(false); setQuery(""); search.reset(); };
  const handleFeedback = async (feedback) => {
    return chat.createCandidates(feedbackMessage.messageId, feedback);
  };
  const isSheetOpen = !!feedbackMessage || isAlbumOpen || isBackgroundOpen;

  return (
    <main className={styles.page} ref={page}>
      <div className={styles.stage} inert={isSheetOpen}>
        {backgroundUrl && <>
          <img className={styles.background} src={backgroundUrl} alt="" />
          <div className={styles.shade} aria-hidden="true" />
        </>}
        {chat.isLoading ? <div className={styles.center} role="status">대화를 불러오는 중이에요.</div>
          : chat.error ? <div className={styles.center} role="alert"><p>{chat.error}</p>
            <button type="button" onClick={chat.reload}>다시 불러오기</button></div>
            : <>
              {!isSearching && (!count || isLeavingFirst) && (
                <div className={count ? styles.firstGone : styles.first} aria-hidden={count ? true : undefined}
                  onTransitionEnd={(event) => { if (event.target === event.currentTarget && count) setIsLeavingFirst(false); }}>
                  <span className={styles.firstFace} aria-hidden="true">
                    <PersonaPortrait imageId={persona.imageId} src={persona.image} name={persona.name} />
                  </span>
                  <h2>아직 나눈 이야기가 없어요</h2>
                  <p>첫 인사를 건네 볼까요?</p>
                </div>
              )}
              <div className={styles.messages} ref={list} aria-label="대화 내역">
                {!isSearching && chat.data?.hasMore && <button type="button" className={styles.history}
                  disabled={isBusy} onClick={() => {
                    previousScroll.current = { height: list.current.scrollHeight, top: list.current.scrollTop };
                    chat.loadOlder();
                  }}>이전 대화 보기</button>}
                {items.map((message, index) => {
                  const previous = items[index - 1];
                  const isNewDay = !previous || chatDate(message.createdAt) !== chatDate(previous.createdAt);
                  const isAnchor = isSearching && message.messageId === search.results[search.index]?.messageId;
                  return (
                    <div key={message.messageId} data-last={index === items.length - 1 || undefined}>
                      {isNewDay && <p className={styles.date}>{chatDate(message.createdAt)}</p>}
                      <ChatMessage message={message} persona={persona}
                        isLast={message.messageId === lastPersonaId}
                        isNext={!isNewDay && previous.senderType === message.senderType && !message.memoryTitle}
                        isBusy={isBusy || isSearching} keyword={isSearching ? search.keyword : ""}
                        isAnchor={isAnchor} isDimmed={hasResults && !isAnchor}
                        onFeedback={(m) => { chat.setNotice(""); setShowTip(false); setFeedbackMessage(m); }}
                        onRegenerate={(id) => chat.createCandidates(id)} onSelect={chat.select} />
                    </div>
                  );
                })}
                {/* 답장을 기다리는 동안 상대 쪽에 점 세 개를 보여준다. */}
                {isTyping && !isSearching && <div className={styles.typing} role="status">
                  <span className={styles.srOnly}>{persona.name}{subjectParticle(persona.name)} 답장을 쓰고 있어요</span>
                  <span className={styles.typingFace} aria-hidden="true">
                    <PersonaPortrait imageId={persona.imageId} src={persona.image} name={persona.name} />
                  </span>
                  <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
                </div>}
                <div ref={bottom} />
              </div>
              {isTipVisible && <p className={styles.tip} role="status" onAnimationEnd={() => setShowTip(false)}>
                마지막 말풍선을 길게 누르면 의견을 남길 수 있어요</p>}
              <div className={styles.bottomBar}>
                {(chat.notice || search.error) && !feedbackMessage &&
                  <p className={styles.notice} role="alert">{search.error || chat.notice}</p>}
                {isSearching ? (
                  <div className={styles.found}>
                    <p role="status">{search.isLoading ? "찾고 있어요…" : search.hasSearched
                      ? search.results.length ? `‘${search.keyword}’ 검색 결과 ${search.results.length}개${search.hasMore ? " 이상" : ""}`
                        : "검색 결과가 없어요." : "검색어를 입력하고 돋보기를 눌러 주세요."}</p>
                    <button type="button" className={styles.iconButton} aria-label="이전 검색 결과"
                      disabled={search.isLoading || search.index <= 0}
                      onClick={() => search.move(-1)}><ChatIcon name="up" size={22} /></button>
                    <button type="button" className={styles.iconButton} aria-label="다음 검색 결과"
                      disabled={search.isLoading || search.index < 0 || (!search.hasMore && search.index >= search.results.length - 1)}
                      onClick={() => search.move(1)}><ChatIcon name="down" size={22} /></button>
                  </div>
                ) : (
                  <form className={styles.composer} ref={composer} onSubmit={handleSend}>
                    {/* 예시 화면에는 진짜 앨범이 없어서 사진 보내기를 숨긴다. */}
                    {!isPreview && <button type="button" className={styles.iconButton} aria-label="추억 앨범 사진 보내기"
                      disabled={isBusy || chat.data?.room.status !== "ACTIVE"}
                      onClick={() => { setShowTip(false); setIsAlbumOpen(true); }}>
                      <ChatIcon name="plus" size={22} />
                    </button>}
                    <input value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="메시지"
                      maxLength={4000} disabled={chat.data?.room.status !== "ACTIVE"} autoComplete="off"
                      placeholder="메시지를 입력하세요." />
                    <button type="submit" className={styles.send} aria-label="메시지 보내기"
                      disabled={!draft.trim() || isBusy || chat.data?.room.status !== "ACTIVE"}>
                      <ChatIcon name="send" size={18} />
                    </button>
                  </form>
                )}
              </div>
            </>}
        {isSearching ? (
          <form className={styles.searchHeader} onSubmit={(event) => {
            event.preventDefault(); search.search(query);
          }}>
            <div className={styles.searchInput}>
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)}
                maxLength={100} placeholder="대화 검색" aria-label="대화 검색어" autoComplete="off" />
              <span>{search.index >= 0 ? `${search.index + 1}/${search.results.length}${search.hasMore ? "+" : ""}` : ""}</span>
              <button className={styles.iconButton} type="submit" disabled={search.isLoading} aria-label="검색 실행">
                <ChatIcon name="search" />
              </button>
            </div>
            <button type="button" className={styles.cancelSearch} onClick={handleCloseSearch}>취소</button>
          </form>
        ) : (
          <header className={styles.header}>
            <SlideLink to={isPreview ? "/dev/maju" : "/maju"} isBack className={styles.iconButton} aria-label="마주하기로 돌아가기">
              <ChatIcon name="back" size={22} />
            </SlideLink>
            <span className={styles.avatar} aria-hidden="true">
              <PersonaPortrait imageId={persona.imageId} src={persona.image} name={persona.name} />
            </span>
            <div className={styles.title}><h1>{persona.name}</h1>
              <p>{[persona.relationshipDescription, persona.days].filter(Boolean).join(" · ")}</p></div>
            <button type="button" className={styles.iconButton} disabled={!chat.data}
              onClick={() => { setShowTip(false); setIsSearching(true); }} aria-label="대화 검색">
              <ChatIcon name="search" size={22} /></button>
            {/* 예시 화면에는 진짜 방이 없어서 배경을 바꿀 수 없다. */}
            {!isPreview && <button type="button" className={styles.iconButton} disabled={!chat.data}
              onClick={() => { setShowTip(false); setIsBackgroundOpen(true); }} aria-label="대화방 배경 바꾸기">
              <ChatIcon name="image" size={22} /></button>}
            {isPreview && <span className={styles.previewBadge}>예시</span>}
          </header>
        )}
      </div>
      {isBackgroundOpen && <BackgroundSheet roomId={roomId} hasBackground={backgroundId != null}
        onClose={() => setIsBackgroundOpen(false)} onChanged={setChangedBackgroundId} />}
      {isAlbumOpen && <AlbumPickSheet personaId={persona.personaId} personaName={persona.name}
        onClose={() => setIsAlbumOpen(false)} onPick={handleSendPhoto} />}
      {feedbackMessage && <FeedbackSheet isSubmitting={chat.pendingAction === "candidates"} error={chat.notice}
        onClose={() => setFeedbackMessage(null)} onSubmit={handleFeedback} />}
    </main>
  );
}

// 실제 방은 로그인 후 조회하며 개발 예시는 별도 경로에서만 사용한다.
export default function ChatRoom({ isPreview = false }) {
  const { roomId } = useParams();
  const isSignedIn = useSyncExternalStore(subscribeToSession, hasActiveSession);
  if (!isChatId(roomId)) return <main className={styles.page}><p className={styles.center}>잘못된 채팅방 주소예요.</p></main>;
  if (!isPreview && !isSignedIn) return <main className={styles.page}>
    <div className={styles.center}><p>대화를 이어가려면 로그인해 주세요.</p>
      <SlideLink to="/login" state={{ fromApp: true }}>로그인</SlideLink></div></main>;
  return <ChatRoomContent key={`${isPreview}/${roomId}`} roomId={roomId} isPreview={isPreview} />;
}
