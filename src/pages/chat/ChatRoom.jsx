import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useParams } from "react-router-dom";
import { hasActiveSession } from "../../api/auth/authApi.js";
import { subscribeToSession } from "../../api/authInterceptor.js";
import ChatIcon from "../../components/chat/ChatIcon.jsx";
import ChatMessage from "../../components/chat/ChatMessage.jsx";
import AlbumPickSheet from "../../components/album/AlbumPickSheet.jsx";
import BackgroundSheet from "../../components/chat/BackgroundSheet.jsx";
import FeedbackSheet from "../../components/chat/FeedbackSheet.jsx";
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
  const [showTip, setShowTip] = useState(true);
  const bottom = useRef(null);
  const previousLength = useRef(0);
  const list = useRef(null);
  const previousScroll = useRef(null);
  const items = isSearching && search.context ? search.context.items : chat.data?.items ?? [];
  const persona = chat.data?.room.persona ?? { name: "페르소나" };
  // 배경을 바꾸면 방을 다시 불러오지 않고 바뀐 번호를 여기 둔다. undefined면 불러온 값을 쓴다.
  const [changedBackgroundId, setChangedBackgroundId] = useState(undefined);
  const [isBackgroundOpen, setIsBackgroundOpen] = useState(false);
  const [isAlbumOpen, setIsAlbumOpen] = useState(false);
  const backgroundId = changedBackgroundId === undefined ? chat.data?.room.backgroundImageId ?? null : changedBackgroundId;
  // 예시 화면은 사진 번호 대신 public 폴더 그림 주소(persona.background)를 쓴다.
  const backgroundUrl = useImageUrl(isPreview ? null : backgroundId, persona.background);
  const lastPersonaId = chat.data?.items.findLast((m) => m.senderType === "PERSONA")?.messageId;
  const count = chat.data?.items.length ?? 0;
  const isBusy = !!chat.pendingAction;

  useEffect(() => {
    const previousTitle = document.title;
    // 탭 제목은 다른 화면과 같이 "MAJU | 화면 이름" 모양이다.
    document.title = `MAJU | ${persona.name}와 대화`;
    return () => { document.title = previousTitle; };
  }, [persona.name]);

  useEffect(() => {
    if (previousScroll.current && !isBusy && list.current) {
      list.current.scrollTop = list.current.scrollHeight - previousScroll.current.height + previousScroll.current.top;
      previousScroll.current = null;
    } else if (!isSearching && count !== previousLength.current) {
      bottom.current?.scrollIntoView({ block: "end" });
    }
    previousLength.current = count;
  }, [count, isSearching, isBusy]);

  const handleSend = async (event) => {
    event.preventDefault();
    if (!draft.trim() || draft.length > 4000 || isBusy) return;
    // 보낸 말은 바로 대화에 올라가므로 입력창을 먼저 비운다. 실패하면 새로 쓴 글이 없을 때만 되돌린다.
    const text = draft;
    setDraft("");
    const sent = await chat.send(text);
    if (!sent) setDraft((current) => current || text);
  };
  // 앨범에서 고른 사진을 보낸다. 시트는 먼저 닫아서 답장을 기다리는 동안 대화가 보이게 한다.
  const handleSendPhoto = async (imageId) => {
    setIsAlbumOpen(false);
    if (isBusy) return;
    await chat.send(null, imageId);
  };
  const handleCloseSearch = () => { setIsSearching(false); setQuery(""); search.reset(); };
  const handleFeedback = async (feedback) => {
    if (await chat.createCandidates(feedbackMessage.messageId, feedback)) setFeedbackMessage(null);
  };

  return (
    <main className={styles.page}>
      {backgroundUrl && <img className={styles.background} src={backgroundUrl} alt="" />}
      <div className={styles.shade} aria-hidden="true" />
      {isSearching ? (
        <form className={styles.searchHeader} onSubmit={(event) => {
          event.preventDefault(); search.search(query);
        }}>
          <label className={styles.searchInput}><ChatIcon name="search" size={17} />
            <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)}
              maxLength={100} placeholder="대화 검색" aria-label="대화 검색어" />
            <span>{search.index >= 0 ? `${search.index + 1}/${search.results.length}${search.hasMore ? "+" : ""}` : ""}</span>
          </label>
          <button className={styles.iconButton} type="submit" disabled={search.isLoading} aria-label="검색 실행">
            <ChatIcon name="search" size={17} />
          </button>
          <button type="button" className={styles.cancelSearch} onClick={handleCloseSearch}>취소</button>
        </form>
      ) : (
        <header className={styles.header}>
          <Link to={isPreview ? "/dev/maju" : "/maju"} className={styles.iconButton} aria-label="마주하기로 돌아가기">
            <ChatIcon name="back" />
          </Link>
          <span className={styles.avatar} aria-hidden="true">
            <PersonaPortrait imageId={persona.imageId} src={persona.image} name={persona.name} />
          </span>
          <div className={styles.title}><h1>{persona.name}</h1>
            <p>{persona.relationshipDescription || "함께하는 대화"}{persona.days ? ` · ${persona.days}` : ""}</p></div>
          <button type="button" className={styles.iconButton} disabled={!chat.data}
            onClick={() => setIsSearching(true)} aria-label="대화 검색"><ChatIcon name="search" /></button>
          {/* 예시 화면에는 진짜 방이 없어서 배경을 바꿀 수 없다. */}
          {!isPreview && <button type="button" className={styles.iconButton} disabled={!chat.data}
            onClick={() => setIsBackgroundOpen(true)} aria-label="대화방 배경 바꾸기"><ChatIcon name="image" /></button>}
          {isPreview && <span className={styles.previewBadge}>예시</span>}
        </header>
      )}
      {chat.isLoading ? <div className={styles.center} role="status">대화를 불러오는 중이에요.</div>
        : chat.error ? <div className={styles.center} role="alert"><p>{chat.error}</p>
          <button type="button" onClick={chat.reload}>다시 불러오기</button></div>
          : <>
            <div className={styles.messages} ref={list} aria-label="대화 내역">
              {!isSearching && chat.data?.hasMore && <button type="button" className={styles.history}
                disabled={isBusy} onClick={() => {
                  previousScroll.current = { height: list.current.scrollHeight, top: list.current.scrollTop };
                  chat.loadOlder();
                }}>이전 대화 보기</button>}
              <div className={styles.spacer} />
              {items.length > 0 && <p className={styles.date}>{chatDate(items[0].createdAt)}</p>}
              {!items.length && <p className={styles.empty}>아직 나눈 이야기가 없어요.<br />첫 인사를 건네 볼까요?</p>}
              {items.map((message, index) => (
                <div key={message.messageId}>
                  {index > 0 && chatDate(message.createdAt) !== chatDate(items[index - 1].createdAt) &&
                    <p className={styles.date}>{chatDate(message.createdAt)}</p>}
                  <ChatMessage message={message} persona={persona}
                    isLast={message.messageId === lastPersonaId && message.messageId === items.at(-1)?.messageId}
                    isBusy={isBusy || isSearching} keyword={isSearching ? search.keyword : ""}
                    isAnchor={isSearching && message.messageId === search.results[search.index]?.messageId}
                    onFeedback={(m) => { chat.setNotice(""); setFeedbackMessage(m); }}
                    onRegenerate={(id) => chat.createCandidates(id)} onSelect={chat.select} />
                  {index === 0 && showTip && !isSearching && <div className={styles.tip}>
                    말풍선을 길게 누르면 의견을 남길 수 있어요
                    <button type="button" aria-label="도움말 닫기" onClick={() => setShowTip(false)}>×</button>
                  </div>}
                </div>
              ))}
              {/* 답장을 기다리는 동안 상대 쪽에 "쓰는 중" 표시를 둔다. */}
              {chat.pendingAction === "send" && <p className={styles.typing} role="status">
                {persona.name}{subjectParticle(persona.name)} 답장을 쓰고 있어요<span aria-hidden="true">…</span>
              </p>}
              <div ref={bottom} />
            </div>
            {(chat.notice || search.error) && !feedbackMessage &&
              <p className={styles.notice} role="alert">{search.error || chat.notice}</p>}
            {isSearching ? (
              <div className={styles.searchFooter}>
                <p role="status">{search.isLoading ? "찾고 있어요…" : search.hasSearched
                  ? search.results.length ? `‘${search.keyword}’ 검색 결과 ${search.results.length}개${search.hasMore ? " 이상" : ""}`
                    : "검색 결과가 없어요." : "검색어를 입력하고 돋보기를 눌러 주세요."}</p>
                <button type="button" aria-label="이전 검색 결과" disabled={search.isLoading || search.index <= 0}
                  onClick={() => search.move(-1)}><ChatIcon name="up" /></button>
                <button type="button" aria-label="다음 검색 결과"
                  disabled={search.isLoading || search.index < 0 || (!search.hasMore && search.index >= search.results.length - 1)}
                  onClick={() => search.move(1)}><ChatIcon name="down" /></button>
              </div>
            ) : (
              <form className={styles.composer} onSubmit={handleSend}>
                {/* 예시 화면에는 진짜 앨범이 없어서 사진 보내기를 숨긴다. */}
                {!isPreview && <button type="button" className={styles.attach} aria-label="추억 앨범 사진 보내기"
                  disabled={isBusy || chat.data?.room.status !== "ACTIVE"} onClick={() => setIsAlbumOpen(true)}>
                  <ChatIcon name="plus" />
                </button>}
                <label className={styles.messageInput}>
                  <span className={styles.srOnly}>메시지</span>
                  <input value={draft} onChange={(event) => setDraft(event.target.value)}
                    maxLength={4000} disabled={chat.data?.room.status !== "ACTIVE"}
                    placeholder="메시지를 입력하세요." />
                </label>
                <button type="submit" className={styles.send} aria-label="메시지 보내기"
                  disabled={!draft.trim() || isBusy || chat.data?.room.status !== "ACTIVE"}>
                  <ChatIcon name="send" />
                </button>
              </form>
            )}
          </>}
      {isBackgroundOpen && <BackgroundSheet roomId={roomId} hasBackground={backgroundId != null}
        onClose={() => setIsBackgroundOpen(false)}
        onChanged={(imageId) => { setChangedBackgroundId(imageId); setIsBackgroundOpen(false); }} />}
      {isAlbumOpen && <AlbumPickSheet personaId={persona.personaId} personaName={persona.name}
        onClose={() => setIsAlbumOpen(false)} onPick={handleSendPhoto} />}
      {feedbackMessage && <FeedbackSheet message={feedbackMessage}
        isSubmitting={chat.pendingAction === "candidates"} error={chat.notice}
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
      <Link to="/login" state={{ fromApp: true }}>로그인</Link></div></main>;
  return <ChatRoomContent key={`${isPreview}/${roomId}`} roomId={roomId} isPreview={isPreview} />;
}
