import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

// React Router가 history.state.idx에 지금 기록 위치를 적어 둔다. 0보다 크면 앱 안에 직전 화면이 있다.
function hasAppHistory() {
  return (globalThis.history?.state?.idx ?? 0) > 0;
}

/**
 * 여러 곳에서 들어오는 화면의 뒤로가기. 앱 안에서 들어왔으면 직전 화면으로 돌아가고,
 * 주소를 직접 열어 직전 화면이 없으면 fallback 주소로 간다.
 * goBack은 버튼용, handleBackLinkClick은 to={fallback}인 <Link>의 onClick용이다.
 */
export default function useGoBack(fallback) {
  const navigate = useNavigate();

  const goBack = useCallback(() => {
    if (hasAppHistory()) navigate(-1);
    else navigate(fallback, { replace: true });
  }, [navigate, fallback]);

  const handleBackLinkClick = useCallback((event) => {
    if (!hasAppHistory()) return;
    event.preventDefault();
    navigate(-1);
  }, [navigate]);

  return { goBack, handleBackLinkClick };
}
