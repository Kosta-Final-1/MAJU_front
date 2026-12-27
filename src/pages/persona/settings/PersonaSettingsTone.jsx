import { Navigate, useParams } from "react-router-dom";

/** 말투는 기본 정보 화면에서 함께 고친다. 예전 말투 주소로 들어오면 그 화면으로 보낸다. */
export default function PersonaSettingsTone() {
  const { personaId } = useParams();
  return <Navigate to={`/personas/${personaId}/settings/basic`} replace />;
}
