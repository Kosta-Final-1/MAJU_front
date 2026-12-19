import { getPersonaMemories } from "../../api/memory/memoryApi.js";
import useMemoryList from "./useMemoryList.js";

/** 페르소나에 붙은 기억일 목록을 불러온다. 돌려주는 값은 useMemoryList와 같다. */
export default function usePersonaMemories(personaId) {
  return useMemoryList(personaId, getPersonaMemories);
}
