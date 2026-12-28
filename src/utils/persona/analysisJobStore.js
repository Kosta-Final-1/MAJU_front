// 초안마다 어떤 카톡 분석 결과로 만들었는지 적어 두는 곳이다. 브라우저 탭을 닫으면 사라진다.
const STORAGE_KEY = "maju_analysis_jobs";

const readAll = () => {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
};

/** 카톡 분석으로 시작한 초안을 만들면 분석 작업 번호를 초안 번호와 함께 적어 둔다. */
export const rememberAnalysisJob = (personaId, analysisJobId) => {
  if (!personaId || !analysisJobId) return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readAll(), [personaId]: analysisJobId }));
  } catch {
    // 저장소를 못 쓰면 분석 결과 없이 예시 대화를 만든다.
  }
};

/** 로그아웃하면 적어 둔 번호를 모두 지운다. */
export const forgetAnalysisJobs = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // 저장소를 못 쓰면 지울 것도 없다.
  }
};

/** 초안의 분석 작업 번호를 꺼낸다. 카톡 없이 만든 초안이면 null이다. */
export const findAnalysisJob = (personaId) => readAll()[personaId] ?? null;
