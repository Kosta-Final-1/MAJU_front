import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as chatApi from "../../api/chat/chatApi.js";
import { chatError, normalizeMessage } from "../../utils/chat/chatFormat.js";
import { createPreviewGateway } from "../../utils/chat/chatPreview.js";

// 방 수명 동안 요청을 관리한다. 예시 모드와 실제 API 경로를 명확히 나눈다.
export default function useChatRoom(roomId, isPreview) {
  const gateway = useMemo(() => isPreview ? createPreviewGateway(roomId) : chatApi, [roomId, isPreview]);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingAction, setPendingAction] = useState("");
  const [attempt, setAttempt] = useState(0);
  const requests = useRef(new Set());
  const active = useRef(true);
  const busy = useRef(false);
  const outgoing = useRef(null);

  useEffect(() => {
    active.current = true;
    const controller = new AbortController();
    gateway.loadChatRoom(roomId, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setData({ ...result, items: result.items.map(normalizeMessage) });
      setIsLoading(false);
    }).catch((cause) => {
      if (controller.signal.aborted) return;
      setError(chatError(cause));
      setIsLoading(false);
    });
    return () => {
      active.current = false;
      controller.abort();
      requests.current.forEach((request) => request.abort());
      requests.current.clear();
    };
  }, [gateway, roomId, attempt]);

  // 다른 비동기 처리와 전송이 겹치지 않도록 단일 실행을 보장한다.
  const runAction = useCallback(async (name, action) => {
    if (busy.current) return null;
    busy.current = true;
    const controller = new AbortController();
    requests.current.add(controller);
    setPendingAction(name);
    setNotice("");
    try {
      const result = await action(controller.signal);
      return active.current && !controller.signal.aborted ? result : null;
    } catch (cause) {
      if (active.current && !controller.signal.aborted) setNotice(chatError(cause));
      return null;
    } finally {
      requests.current.delete(controller);
      busy.current = false;
      if (active.current) setPendingAction("");
    }
  }, []);

  const updateMessage = useCallback((messageId, patch) => {
    setData((previous) => ({ ...previous, items: previous.items.map((message) =>
      message.messageId === messageId ? { ...message, ...patch } : message) }));
  }, []);

  /**
   * 보낸 말을 화면에 바로 올리고, 답장이 오면 서버가 준 내 메시지로 바꿔 끼운 뒤 답장을 붙인다.
   * 실패하면 먼저 올린 말풍선을 지우고 false를 돌려준다(입력창 되돌리기는 화면이 한다).
   * imageId가 있으면 추억 앨범 사진(IMAGE) 메시지다. 사진 번호는 채팅 API 규칙대로 문자열이다.
   */
  const send = async (content, imageId = null) => {
    if (busy.current) return false;
    // 응답을 못 받은 같은 입력에는 같은 UUID를 사용해 중복 저장을 방지한다.
    if (!outgoing.current || outgoing.current.content !== content || outgoing.current.imageId !== imageId) {
      outgoing.current = imageId
        ? { content, imageId, clientRequestId: crypto.randomUUID(), messageType: "IMAGE" }
        : { content, clientRequestId: crypto.randomUUID(), messageType: "TEXT" };
    }
    const request = outgoing.current;
    // 서버 번호가 오기 전까지 쓰는 임시 번호다. 서버 번호(숫자 문자열)와 겹치지 않는다.
    const localId = `local-${request.clientRequestId}`;
    const withoutLocal = (items) => items.filter((m) => m.messageId !== localId);
    setData((previous) => ({ ...previous, items: [...withoutLocal(previous.items), {
      messageId: localId, senderType: "USER", messageType: request.messageType, content: request.content,
      imageId: request.imageId ?? null, sent: true, isLocal: true, createdAt: new Date().toISOString(), candidates: [],
    }] }));

    const result = await runAction("send", (signal) => gateway.sendChatMessage(roomId, request, signal));
    if (!result) {
      if (active.current) setData((previous) => previous && { ...previous, items: withoutLocal(previous.items) });
      return false;
    }
    outgoing.current = null;
    setData((previous) => {
      const items = withoutLocal(previous.items);
      const fresh = [result.userMessage, result.assistantMessage].filter(Boolean).map(normalizeMessage);
      const ids = new Set(items.map((m) => m.messageId));
      return { ...previous, items: [...items, ...fresh.filter((m) => !ids.has(m.messageId))] };
    });
    return true;
  };

  const createCandidates = async (messageId, feedback) => {
    const result = await runAction("candidates", (signal) =>
      gateway.createCandidates(roomId, messageId, feedback, signal));
    if (!result) return false;
    setData((previous) => ({ ...previous, items: previous.items.map((message) =>
      message.messageId === messageId
        ? { ...message, candidates: [...message.candidates, ...result.candidates] } : message) }));
    return true;
  };

  const select = async (messageId, candidateId) => {
    const result = await runAction("selection", (signal) =>
      gateway.selectCandidate(roomId, messageId, candidateId, signal));
    if (result) updateMessage(messageId, result);
  };

  const loadOlder = async () => {
    if (!data?.hasMore) return;
    const result = await runAction("history", (signal) =>
      gateway.loadOlderMessages(roomId, data.nextCursor, signal));
    if (!result) return;
    setData((previous) => {
      const ids = new Set(previous.items.map((m) => m.messageId));
      return { ...previous, ...result, items: [
        ...result.items.map(normalizeMessage).filter((m) => !ids.has(m.messageId)), ...previous.items,
      ] };
    });
  };

  const pendingId = data?.items.findLast((m) => m.senderType === "PERSONA" && !m.sent)?.messageId;
  useEffect(() => {
    if (!pendingId || isPreview) return;
    const controller = new AbortController();
    let timer;
    let count = 0;
    const poll = async () => {
      try {
        const message = await chatApi.getChatMessage(roomId, pendingId, controller.signal);
        if (controller.signal.aborted) return;
        updateMessage(pendingId, message);
        count += 1;
        if (!message.sent && count < 15) timer = setTimeout(poll, 2000);
        else if (!message.sent) setNotice("자동 확인을 멈췄어요. 답장의 전송 상태는 아직 확인되지 않았어요.");
      } catch (cause) {
        if (!controller.signal.aborted) setNotice(chatError(cause));
      }
    };
    timer = setTimeout(poll, 2000);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [pendingId, isPreview, roomId, updateMessage]);

  const reload = () => { setError(""); setIsLoading(true); setAttempt((value) => value + 1); };
  return { data, isLoading, error, notice, pendingAction, gateway, send, createCandidates,
    select, loadOlder, reload, setNotice };
}
