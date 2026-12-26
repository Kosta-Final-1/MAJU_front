import { Navigate } from "react-router-dom";

/** 마이 홈은 마이페이지(/my/settings)와 합쳤다. 예전 주소로 들어와도 같은 화면을 보여준다. */
export default function MyHome() {
  return <Navigate to="/my/settings" replace />;
}
