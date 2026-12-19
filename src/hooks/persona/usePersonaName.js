import { useState } from "react";
import useDraftPersona from "./useDraftPersona.js";
import usePersonaDetail from "./usePersonaDetail.js";

/**
 * 그 사람의 날 화면들이 제목에 쓸 이름을 불러온다. 만들기 중이면 초안을, 설정이면 완성된 페르소나를 부른다.
 * 둘 다 부르되 쓰지 않는 쪽에는 id를 주지 않아서 요청이 한 번만 간다. 훅은 조건에 따라 부를 수 없어서 이렇게 한다.
 * - name: 아직 안 왔으면 null
 * - source: DraftLoadError에 그대로 넘길 수 있는 값(loadError, isNotFound, retry)
 */
export default function usePersonaName(personaId, isSettings) {
  const [name, setName] = useState(null);
  const draft = useDraftPersona(isSettings ? undefined : personaId, (data) => setName(data.name));
  const detail = usePersonaDetail(isSettings ? personaId : undefined, (data) => setName(data.name));
  return { name, source: isSettings ? detail : draft };
}
