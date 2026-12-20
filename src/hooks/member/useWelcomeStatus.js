import { useEffect, useState } from "react";
import { getPersonas } from "../../api/chat/chatApi.js";
import { getProfile } from "../../api/member/memberApi.js";

/**
 * 환영 화면에 필요한 두 가지를 함께 불러온다: 내 정보(닉네임·생일)와 완성된(ACTIVE) 페르소나 목록.
 * 하나라도 실패하면 loadError를 채우고, retry로 다시 부른다.
 */
export default function useWelcomeStatus() {
  const [status, setStatus] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getProfile(controller.signal), getPersonas(controller.signal)])
      .then(([profile, personas]) => {
        if (controller.signal.aborted) return;
        const activePersonas = (Array.isArray(personas) ? personas : []).filter(
          (persona) => persona.status === "ACTIVE",
        );
        setStatus({ profile, activePersonas });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError("시작 준비 상태를 불러오지 못했어요.");
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setLoadError("");
    setStatus(null);
    setAttempt((value) => value + 1);
  };

  return { status, loadError, retry };
}
