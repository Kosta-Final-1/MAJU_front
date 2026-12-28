import { useRef, useState } from "react";
import { analysisErrorMessage, getSpeakers, requestAnalysis } from "../../api/persona/analysisApi.js";
import { startToneSearch } from "../../utils/persona/toneSearch.js";

const MAX_FILE_BYTES = 100 * 1024 * 1024;

/**
 * 카톡 대화 첨부 화면의 흐름을 관리한다. 단계(step)는 다음 순서다.
 * start(파일 고르기) → pick(말한 사람 고르기) → started(찾기 시작함)
 * 결과는 여기서 기다리지 않는다. 앱 전체에 하나 있는 ToneSearchWatcher가 끝났는지 보고 팝업으로 알린다.
 * target은 찾은 말투를 채울 페르소나다. { personaId, isSettings }
 */
export default function useKakaoImport(target) {
  const [step, setStep] = useState("start");
  const [file, setFile] = useState(null);
  const [speakers, setSpeakers] = useState([]);
  const [speakerName, setSpeakerName] = useState("");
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
        startToneSearch({ jobId: data.jobId, speakerName, target });
        setStep("started");
      },
    );
  };

  // 처음부터 다시 올린다.
  const reset = () => {
    setStep("start");
    setFile(null);
    setSpeakers([]);
    setSpeakerName("");
    setError("");
  };
  return {
    step,
    file,
    speakers,
    speakerName,
    setSpeakerName,
    error,
    isBusy,
    chooseFile,
    analyze,
    reset,
  };
}
