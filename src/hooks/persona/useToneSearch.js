import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import {
  getToneSearch,
  holdTonePopup,
  isToneTarget,
  subscribeToToneSearch,
  TONE_STATUS,
} from "../../utils/persona/toneSearch.js";

/** 지금 찾고 있는 말투를 읽는다. 바뀌면 화면을 다시 그린다. */
export default function useToneSearch() {
  return useSyncExternalStore(subscribeToToneSearch, getToneSearch);
}

/**
 * 입력 화면에서 찾은 말투를 받는다. 이 페르소나의 말투를 적용했으면 폼이 준비된 뒤(isReady) onFound를 한 번 부른다.
 * - isFinding: 이 페르소나의 말투를 찾는 중인지.
 * - analysisJobId: 저장할 때 함께 보낼 분석 번호. 적용하기 전에는 없다. 끝나지 않은 번호를 보내면 서버가 거절한다.
 */
export function useFoundTone({ personaId, isSettings = false, isReady, onFound }) {
  const search = useToneSearch();
  const isMine = isToneTarget(search?.target, personaId, isSettings);
  const analysisJobId = isMine && isReady && search.status === TONE_STATUS.APPLIED ? search.jobId : null;
  const handleFound = useEffectEvent(() => onFound(search.result));

  useEffect(() => {
    if (analysisJobId) handleFound();
  }, [analysisJobId]);

  return { isFinding: isMine && search.status === TONE_STATUS.RUNNING, analysisJobId };
}

/** 고르기 시트를 여는 화면에서 부른다. 고르던 시트가 끝난 뒤에 완료 팝업이 뜬다. */
export function useHoldTonePopup(isOpen) {
  useEffect(() => (isOpen ? holdTonePopup() : undefined), [isOpen]);
}
