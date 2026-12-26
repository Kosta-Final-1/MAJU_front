import { useEffect, useRef, useState } from "react";
import {
  analysisErrorMessage,
  getAnalysisJob,
  getSpeakers,
  requestAnalysis,
} from "../../api/persona/analysisApi.js";

// 분석 결과를 다시 물어보는 간격과, 그만 기다리는 횟수다(2초 × 90번 = 3분).
const POLL_INTERVAL_MS = 2000;
const MAX_POLLS = 90;
const MAX_FILE_BYTES = 100 * 1024 * 1024;
const WAITING_STATUSES = ["PENDING", "PROCESSING"];

/**
 * 카톡 대화 첨부 화면의 흐름을 관리한다. 단계(step)는 다음 순서다.
 * start(파일 고르기) → pick(말한 사람 고르기) → analyzing(분석 기다리기) → result(찾은 내용)
 */
export default function useKakaoImport() {
  const [step, setStep] = useState("start");
  const [file, setFile] = useState(null);
  const [speakers, setSpeakers] = useState([]);
  const [speakerName, setSpeakerName] = useState("");
  const [jobId, setJobId] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  // 두 번 눌러도 요청이 한 번만 가도록 즉시 바뀌는 ref로 막는다.
  const busyRef = useRef(false);

  // 요청 하나를 잠금·오류 처리와 함께 실행한다. 성공하면 onDone에 응답을 넘긴다.
  const run = async (request, onDone) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsBusy(true);
    setError("");
    try {
      onDone(await request());
    } catch (requestError) {
      setError(analysisErrorMessage(requestError));
    } finally {
      busyRef.current = false;
      setIsBusy(false);
    }
  };

  // 파일을 고르면 크기를 먼저 보고, 말한 사람 목록을 받아 다음 단계로 간다.
  const chooseFile = (chosen) => {
    if (!chosen) return;
    if (chosen.size > MAX_FILE_BYTES) {
      setError("대화 파일은 100MB까지 올릴 수 있어요.");
      return;
    }
    run(
      () => getSpeakers(chosen),
      (names) => {
        if (names.length === 0) {
          setError("대화에서 말한 사람을 찾지 못했어요. 카카오톡에서 내보낸 .txt나 .csv 파일인지 확인해 주세요.");
          return;
        }
        setFile(chosen);
        setSpeakers(names);
        // 한 명뿐이면 고를 필요가 없어서 미리 골라 둔다.
        setSpeakerName(names.length === 1 ? names[0] : "");
        setStep("pick");
      },
    );
  };

  const analyze = () => {
    if (!file || !speakerName) return;
    run(
      () => requestAnalysis(file, speakerName),
      (data) => {
        setJobId(data.jobId);
        setStep("analyzing");
      },
    );
  };

  // 분석을 맡긴 뒤 끝날 때까지 몇 초마다 다시 물어본다. 화면을 떠나면 멈춘다.
  useEffect(() => {
    if (step !== "analyzing" || !jobId) return undefined;
    const controller = new AbortController();
    let timer;
    let polls = 0;
    const poll = async () => {
      try {
        const data = await getAnalysisJob(jobId, controller.signal);
        if (controller.signal.aborted) return;
        if (data.status === "COMPLETED") {
          setResult(data.result);
          setStep("result");
          return;
        }
        if (!WAITING_STATUSES.includes(data.status) || ++polls >= MAX_POLLS) {
          setError(
            data.status === "FAILED"
              ? "대화를 살펴보지 못했어요. 다시 시도해 주세요."
              : "시간이 너무 오래 걸렸어요. 잠시 후 다시 시도해 주세요.",
          );
          setStep("pick");
          return;
        }
        timer = setTimeout(poll, POLL_INTERVAL_MS);
      } catch (pollError) {
        if (controller.signal.aborted) return;
        setError(analysisErrorMessage(pollError));
        setStep("pick");
      }
    };
    timer = setTimeout(poll, POLL_INTERVAL_MS);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [step, jobId]);

  // 처음부터 다시 올린다.
  const reset = () => {
    setStep("start");
    setFile(null);
    setSpeakers([]);
    setSpeakerName("");
    setJobId(null);
    setResult(null);
    setError("");
  };
  // 찾은 내용에서 다른 사람으로 다시 고른다. 올린 파일은 그대로 쓴다.
  const backToPick = () => {
    setStep("pick");
    setResult(null);
    setError("");
  };

  return {
    step,
    file,
    speakers,
    speakerName,
    setSpeakerName,
    jobId,
    result,
    error,
    isBusy,
    chooseFile,
    analyze,
    reset,
    backToPick,
  };
}
