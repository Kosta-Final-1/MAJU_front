import { useEffect, useRef, useState } from "react";
import { chatError, normalizeMessage } from "../../utils/chat/chatFormat.js";

const EMPTY = { keyword: "", results: [], index: -1, context: null,
  hasMore: false, cursor: null, isLoading: false, error: "", hasSearched: false };

// 검색 요청을 교체할 때 이전 요청을 취소해 늦게 온 결과가 화면을 덮지 않게 한다.
export default function useChatSearch(roomId, gateway) {
  const [state, setState] = useState(EMPTY);
  const controllerRef = useRef(null);
  useEffect(() => () => controllerRef.current?.abort(), []);

  const search = async (keyword) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const query = keyword.trim();
    if (!query || query.length > 100) {
      setState({ ...EMPTY, error: "검색어를 1~100자로 입력해 주세요." });
      return;
    }
    setState({ ...EMPTY, keyword: query, isLoading: true, hasSearched: true });
    try {
      const result = await gateway.searchMessages(roomId, query, undefined, controller.signal);
      const context = result.items.length
        ? await gateway.getMessageContext(roomId, result.items[0].messageId, controller.signal) : null;
      if (controller.signal.aborted) return;
      setState({ keyword: query, results: result.items, index: result.items.length ? 0 : -1,
        context: context ? { ...context, items: context.items.map(normalizeMessage) } : null,
        hasMore: result.hasMore, cursor: result.nextCursor, isLoading: false, error: "", hasSearched: true });
    } catch (cause) {
      if (!controller.signal.aborted) setState((s) => ({ ...s, isLoading: false, error: chatError(cause) }));
    }
  };

  const move = async (direction) => {
    if (state.isLoading) return;
    const controller = new AbortController();
    controllerRef.current?.abort();
    controllerRef.current = controller;
    setState((s) => ({ ...s, isLoading: true, error: "" }));
    try {
      let results = state.results;
      let hasMore = state.hasMore;
      let cursor = state.cursor;
      const index = state.index + direction;
      if (index >= results.length && hasMore) {
        const next = await gateway.searchMessages(roomId, state.keyword, cursor, controller.signal);
        const ids = new Set(results.map((m) => m.messageId));
        results = [...results, ...next.items.filter((m) => !ids.has(m.messageId))];
        hasMore = next.hasMore;
        cursor = next.nextCursor;
      }
      if (!results[index]) {
        if (!controller.signal.aborted) setState((s) => ({ ...s, hasMore, cursor, isLoading: false }));
        return;
      }
      const context = await gateway.getMessageContext(roomId, results[index].messageId, controller.signal);
      if (!controller.signal.aborted) setState((s) => ({ ...s, results, index, hasMore, cursor,
        context: { ...context, items: context.items.map(normalizeMessage) }, isLoading: false }));
    } catch (cause) {
      if (!controller.signal.aborted) setState((s) => ({ ...s, isLoading: false, error: chatError(cause) }));
    }
  };

  const reset = () => { controllerRef.current?.abort(); setState(EMPTY); };
  return { ...state, search, move, reset };
}
