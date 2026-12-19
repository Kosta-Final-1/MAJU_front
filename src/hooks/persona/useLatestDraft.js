import { useEffect, useState } from "react";
import { getDraftPersonas } from "../../api/persona/personaApi.js";

/**
 * 새로 만들기 화면에서 만들다 만 초안이 있는지 본다. 가장 최근에 고친 초안 하나만 돌려준다.
 * enabled가 false면(이미 초안을 고치는 중) 부르지 않는다. 실패하면 조용히 넘어간다. 이어 만들기 안내는 없어도 만들기는 할 수 있어서다.
 */
export default function useLatestDraft(enabled) {
  const [latestDraft, setLatestDraft] = useState(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    getDraftPersonas(controller.signal)
      .then((drafts) => {
        if (!controller.signal.aborted) setLatestDraft(drafts[0] ?? null);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [enabled]);

  return latestDraft;
}
