import { CHIP_SEPARATOR } from "./toPersonaRequest.js";
import { joinSpeechStyle, splitSpeechStyle } from "./speechStyleText.js";
import { splitChips } from "./splitChips.js";

/**
 * 말투 찾기(카톡 분석)의 진행 상태를 앱 전체에서 함께 쓰려고 두는 곳이다. 새로고침해도 이어지게 탭에 저장한다.
 * 한 번에 하나만 찾는다. 없으면 null이고, 있으면 { jobId, speakerName, target, status, result, error }다.
 * - target: 어느 페르소나에 채울지. { personaId, isSettings }이고, 아직 저장하지 않은 새 페르소나면 personaId가 null이다.
 * - status: RUNNING(찾는 중) → FOUND(찾음, 적용할지 묻는 중) → APPLIED(적용함, 저장 전) 또는 FAILED(실패)
 */
export const TONE_STATUS = { RUNNING: "RUNNING", FOUND: "FOUND", APPLIED: "APPLIED", FAILED: "FAILED" };

const STORAGE_KEY = "maju_tone_search";
// 성격·말투 칸은 1000자까지 저장된다. 말투 칸에 함께 담는 메모 자리를 남기고, 넘치는 것은 더하지 않는다.
const CHIPS_MAX_LENGTH = 800;

const read = () => {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

let search = read();
let holdCount = 0;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

const save = (next) => {
  search = next;
  try {
    if (next) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // 저장소를 못 쓰면 새로고침 전까지만 이어진다.
  }
  notify();
};

export const subscribeToToneSearch = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getToneSearch = () => search;

/** 분석을 맡긴 뒤 부른다. */
export const startToneSearch = ({ jobId, speakerName, target }) =>
  save({ jobId, speakerName, target, status: TONE_STATUS.RUNNING, result: null, error: "" });

// 늦게 온 응답이 그 사이 새로 시작한 분석을 바꾸지 않게, 번호와 상태가 맞을 때만 바꾼다.
const change = (jobId, from, changes) => {
  if (search?.jobId === jobId && search.status === from) save({ ...search, ...changes });
};
export const finishToneSearch = (jobId, result) =>
  change(jobId, TONE_STATUS.RUNNING, { status: TONE_STATUS.FOUND, result: result ?? {} });
export const failToneSearch = (jobId, error) =>
  change(jobId, TONE_STATUS.RUNNING, { status: TONE_STATUS.FAILED, error });
export const applyToneSearch = (jobId) => change(jobId, TONE_STATUS.FOUND, { status: TONE_STATUS.APPLIED });

export const clearToneSearch = () => {
  if (search) save(null);
};
/** 적용한 결과를 저장했거나 버릴 때 부른다. 그 사이 새로 시작한 다른 분석은 지우지 않는다. */
export const clearAppliedTone = (jobId) => {
  if (search?.status === TONE_STATUS.APPLIED && search.jobId === jobId) save(null);
};

export const isToneTarget = (target, personaId, isSettings = false) =>
  Boolean(target) && target.isSettings === isSettings && target.personaId === (personaId ? String(personaId) : null);

/** 새 페르소나가 초안으로 저장되면, 찾던 말투를 그 초안에 이어 준다. */
export const linkToneToDraft = (personaId) => {
  if (isToneTarget(search?.target, null)) {
    save({ ...search, target: { personaId: String(personaId), isSettings: false } });
  }
};
/** 초안을 완성하면 만들기 화면이 없어지므로, 찾던 말투를 설정 화면에 이어 준다. */
export const moveToneToSettings = (personaId) => {
  if (isToneTarget(search?.target, personaId)) {
    save({ ...search, target: { ...search.target, isSettings: true } });
  }
};
/** 페르소나를 지우면 찾던 말투도 채울 곳이 없다. */
export const clearToneOf = (personaId) => {
  if (search?.target.personaId === String(personaId)) save(null);
};

/** 고르기 시트가 열려 있는 동안 완료 팝업을 미룬다. 돌려준 함수를 부르면 다시 뜬다. */
export const holdTonePopup = () => {
  holdCount += 1;
  notify();
  return () => {
    holdCount -= 1;
    notify();
  };
};
export const getIsToneHeld = () => holdCount > 0;

/** 직접 고른 것(mine)은 남기고, 찾은 것(found) 중 아직 없는 것만 뒤에 더한다. */
export const addChips = (mine, found) => {
  const merged = [...mine];
  splitChips((found ?? []).join(CHIP_SEPARATOR)).forEach((name) => {
    const isTooLong = [...merged, name].join(CHIP_SEPARATOR).length > CHIPS_MAX_LENGTH;
    if (!merged.includes(name) && !isTooLong) merged.push(name);
  });
  return merged;
};

/** 말투 칸(첫 줄은 칩, 다음 줄부터 메모)에 찾은 말투를 더한다. 메모는 그대로 둔다. */
export const addToSpeechStyle = (text, found) => {
  const { speechStyles, memo } = splitSpeechStyle(text);
  return joinSpeechStyle({ speechStyles: addChips(speechStyles, found), memo });
};

/** 저장된 초안에 찾은 성격과 말투를 더한다. 다른 칸은 그대로 둔다. */
export const addToneToDraft = (draft, { personalityKeywords, speechStyleKeywords }) => ({
  ...draft,
  personalityDescription: addChips(splitChips(draft.personalityDescription), personalityKeywords).join(CHIP_SEPARATOR),
  speechStyle: addToSpeechStyle(draft.speechStyle, speechStyleKeywords),
});

/** 적용한 값을 채울 화면 주소들이다. 첫 번째가 다른 화면에서 적용했을 때 데려갈 곳이다. */
export const toneFormPaths = ({ personaId, isSettings }) => {
  if (isSettings) return [`/personas/${personaId}/settings/basic`];
  if (!personaId) return ["/personas/new"];
  return [1, 2, 3].map((step) => `/personas/drafts/${personaId}/step/${step}`);
};

// 날을 적는 중이거나 결제가 진행되는 화면. 적던 내용과 결제가 끊기지 않게 팝업을 미룬다.
const QUIET_PATHS = [/\/days\/(new|[^/]+\/edit)$/, /^\/my\/subscription\/billing\//];
export const isQuietPath = (pathname) => QUIET_PATHS.some((pattern) => pattern.test(pathname));
