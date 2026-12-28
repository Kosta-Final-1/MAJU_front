import { useEffect, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { analysisErrorMessage, getAnalysisJob } from "../../api/persona/analysisApi.js";
import { getAccessToken, subscribeToSession } from "../../api/authInterceptor.js";
import useToneSearch from "../../hooks/persona/useToneSearch.js";
import { forgetAnalysisJobs } from "../../utils/persona/analysisJobStore.js";
import {
  applyToneSearch,
  clearToneSearch,
  failToneSearch,
  finishToneSearch,
  getIsToneHeld,
  isQuietPath,
  subscribeToToneSearch,
  TONE_STATUS,
  toneFormPaths,
} from "../../utils/persona/toneSearch.js";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import { slideToPage } from "../common/pageSlide.js";
import styles from "./ToneSearchWatcher.module.css";

const POLL_INTERVAL_MS = 3000;
const FAILED_MESSAGE = "적어 둔 내용은 그대로 있어요.\n대화 파일을 다시 올려 찾을 수 있어요.";
// 다시 물어봐도 답이 같은 오류(없는 작업 등)인지 본다. 401은 로그인 만료 화면이 맡고, 408·429와 연결 오류는 다시 물어본다.
const isFinalError = (error) => {
  const status = error.response?.status;
  return status >= 400 && status < 500 && ![401, 408, 429].includes(status);
};

const getIsLoggedIn = () => getAccessToken() !== null;

/**
 * 말투 찾기가 끝났는지 물어보고, 끝나면 어느 화면에서든 팝업을 띄운다.
 * 화면을 옮겨도 멈추지 않게 App에 한 번만 둔다.
 */
export default function ToneSearchWatcher() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isLoggedIn = useSyncExternalStore(subscribeToSession, getIsLoggedIn);
  const isHeld = useSyncExternalStore(subscribeToToneSearch, getIsToneHeld);
  const search = useToneSearch();
  const runningId = isLoggedIn && search?.status === TONE_STATUS.RUNNING ? search.jobId : null;

  // 로그아웃하면 다음에 로그인한 사람에게 보이지 않게 지운다.
  useEffect(() => {
    if (isLoggedIn) return;
    clearToneSearch();
    forgetAnalysisJobs();
  }, [isLoggedIn]);

  useEffect(() => {
    if (!runningId) return undefined;
    const controller = new AbortController();
    let timer;
    const poll = async () => {
      try {
        const { status, result } = await getAnalysisJob(runningId, controller.signal);
        if (controller.signal.aborted) return;
        if (status === "COMPLETED") return finishToneSearch(runningId, result);
        if (status === "FAILED") return failToneSearch(runningId, "");
      } catch (error) {
        if (controller.signal.aborted) return;
        if (isFinalError(error)) return failToneSearch(runningId, analysisErrorMessage(error));
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };
    poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [runningId]);

  if (!isLoggedIn || !search || isHeld || isQuietPath(pathname)) return null;
  const { jobId, speakerName, target, status, result, error } = search;
  // 만들기·설정 화면끼리는 방문 기록을 바꿔 끼우고, 채팅 같은 다른 화면에서는 뒤로 가기로 돌아올 수 있게 쌓는다.
  const goTo = (path, state) =>
    slideToPage(() => navigate(path, { replace: pathname.startsWith("/personas/"), state }));

  if (status === TONE_STATUS.FAILED) {
    const handleRetry = () => {
      clearToneSearch();
      if (target.isSettings) goTo(`/personas/${target.personaId}/settings/kakao`);
      else goTo("/personas/new/start", { draftId: target.personaId });
    };
    return (
      <ConfirmDialog
        key={jobId}
        title="말투를 찾지 못했어요"
        message={error ? `${error}\n${FAILED_MESSAGE}` : FAILED_MESSAGE}
        cancelLabel="닫기"
        confirmLabel="다시 찾기"
        onCancel={clearToneSearch}
        onConfirm={handleRetry}
      />
    );
  }
  if (status !== TONE_STATUS.FOUND) return null;

  const rows = [
    ["성격", result.personalityKeywords ?? []],
    ["말투", result.speechStyleKeywords ?? []],
  ].filter(([, names]) => names.length > 0);
  const handleApply = () => {
    applyToneSearch(jobId);
    const paths = toneFormPaths(target);
    // 채울 화면에 있으면 그대로 두고, 아니면 데려간다.
    if (!paths.includes(pathname)) goTo(paths[0]);
  };
  return (
    <ConfirmDialog
      key={jobId}
      title={`${speakerName}의 말투를 찾았어요`}
      message={rows.length > 0 ? "적용하면 직접 고른 것에 더해져요." : "적용하면 대화할 때 이 말투를 참고해요."}
      cancelLabel="적용 안 함"
      confirmLabel="적용"
      onCancel={clearToneSearch}
      onConfirm={handleApply}
    >
      {rows.length > 0 && (
        <dl className={styles.found}>
          {rows.map(([label, names]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{names.join(", ")}</dd>
            </div>
          ))}
        </dl>
      )}
    </ConfirmDialog>
  );
}
