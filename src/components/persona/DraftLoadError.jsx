import { useNavigate } from "react-router-dom";
import StatusMessage from "./StatusMessage.jsx";

/**
 * 초안을 불러오지 못했을 때 보여준다. 없는 초안(404)이면 다시 불러와도 소용없어서 새로 만들기로 보낸다.
 * replace로 이동해서 뒤로 가기를 눌러도 이 실패 화면으로 돌아오지 않는다.
 */
export default function DraftLoadError({ draft }) {
  const navigate = useNavigate();

  if (draft.isNotFound) {
    return (
      <StatusMessage
        message={draft.loadError}
        isError
        actionLabel="새로 만들기"
        onAction={() => navigate("/personas/new", { replace: true })}
      />
    );
  }
  return (
    <StatusMessage message={draft.loadError} isError actionLabel="다시 시도" onAction={draft.retry} />
  );
}
