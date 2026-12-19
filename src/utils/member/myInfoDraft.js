// 나의 정보 임시 저장. 서버에 초안 API가 없어서 이 브라우저(localStorage)에만 둔다.
// 회원마다 키를 나눠서, 같은 브라우저로 다른 계정이 로그인해도 남의 초안이 보이지 않게 한다.
const draftKey = (memberId) => `maju.myInfoDraft.${memberId}`;

/** 저장된 초안 { nickname, birthday }를 읽는다. 없거나 깨졌으면 null. */
export function readMyInfoDraft(memberId) {
  if (memberId == null) return null;
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey(memberId)));
    if (!draft || typeof draft !== "object") return null;
    return {
      nickname: typeof draft.nickname === "string" ? draft.nickname : null,
      birthday: typeof draft.birthday === "string" ? draft.birthday : null,
    };
  } catch {
    return null;
  }
}

/** 입력이 바뀔 때마다 초안을 덮어쓴다. 저장 공간이 막혀도 입력은 계속할 수 있게 조용히 넘어간다. */
export function saveMyInfoDraft(memberId, draft) {
  if (memberId == null) return;
  try {
    localStorage.setItem(draftKey(memberId), JSON.stringify(draft));
  } catch {
    // 시크릿 창처럼 저장이 막힌 경우다. 임시 저장만 빠진다.
  }
}

/** 저장을 마쳤거나 "처음부터"를 고르면 초안을 지운다. */
export function clearMyInfoDraft(memberId) {
  if (memberId == null) return;
  try {
    localStorage.removeItem(draftKey(memberId));
  } catch {
    // 지우지 못해도 다음 저장 때 덮어쓴다.
  }
}
