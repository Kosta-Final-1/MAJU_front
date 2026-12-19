import { useEffect, useState } from "react";
import { getPersonas } from "../../api/chat/chatApi.js";

/** 완성된(ACTIVE) 페르소나 목록을 불러온다. 구독 화면에서 "페르소나 n / 3"과 페르소나 고르기에 쓴다. */
export default function useActivePersonas() {
  const [personas, setPersonas] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getPersonas(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setPersonas((Array.isArray(items) ? items : []).filter((item) => item.status === "ACTIVE"));
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError("페르소나 목록을 불러오지 못했어요.");
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setLoadError("");
    setPersonas(null);
    setAttempt((value) => value + 1);
  };

  return { personas, loadError, retry };
}
