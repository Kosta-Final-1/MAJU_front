import { isAxiosError } from "axios";
import apiClient from "../apiClient.js";

// 파일을 올리는 요청은 기본 10초보다 오래 걸릴 수 있어서 넉넉히 둔다.
const UPLOAD_TIMEOUT_MS = 180000;

// 카톡 파일 하나를 multipart 본문으로 만든다. 서버는 "file" 이름으로 받는다.
const toFileForm = (file, extra = {}) => {
  const form = new FormData();
  form.append("file", file);
  Object.entries(extra).forEach(([key, value]) => form.append(key, value));
  return form;
};

/** 카톡 대화 파일에서 말한 사람 이름 목록을 받는다. 예: ["하루", "지우"] */
export async function getSpeakers(file) {
  const { data } = await apiClient.post("/analysis-jobs/speakers", toFileForm(file), {
    timeout: UPLOAD_TIMEOUT_MS,
  });
  return Array.isArray(data?.speakers) ? data.speakers.map((speaker) => speaker.name) : [];
}

/** 고른 사람의 말투 분석을 맡긴다. 결과는 바로 오지 않고 jobId로 다시 물어본다. */
export async function requestAnalysis(file, speakerName) {
  const { data } = await apiClient.post("/analysis-jobs", toFileForm(file, { speakerName }), {
    timeout: UPLOAD_TIMEOUT_MS,
  });
  return data;
}

/** 분석 작업 상태를 본다. status가 COMPLETED일 때만 result가 있다. */
export async function getAnalysisJob(jobId, signal) {
  const { data } = await apiClient.get(`/analysis-jobs/${jobId}`, { signal });
  return data;
}

/** 분석 API 실패 문구. 서버가 이유를 알려주면(파일 크기, 메시지 부족 등) 그 문구를 그대로 쓴다. */
export function analysisErrorMessage(error) {
  if (!isAxiosError(error)) return "대화를 살펴보지 못했어요. 다시 시도해 주세요.";
  if (error.code === "ECONNABORTED") return "시간이 너무 오래 걸렸어요. 잠시 후 다시 시도해 주세요.";
  return error.response?.data?.message ?? "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
}
