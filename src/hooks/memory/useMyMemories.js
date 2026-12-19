import { getMyMemories } from "../../api/memory/memoryApi.js";
import useMemoryList from "./useMemoryList.js";

// 나의 기억일은 고를 대상이 없어서 key를 고정한다.
const MY_KEY = "me";
const loadMine = (_key, signal) => getMyMemories(signal);

/** 나의 날(내 기억일) 목록을 불러온다. 돌려주는 값은 useMemoryList와 같다. */
export default function useMyMemories() {
  return useMemoryList(MY_KEY, loadMine);
}
