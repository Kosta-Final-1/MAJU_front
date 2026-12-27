import { Link, useNavigate } from "react-router-dom";
import { slideToPage } from "./pageSlide.js";

/** 누르면 화면이 옆으로 밀리며 넘어가는 Link다. onSlide가 있으면 to로 가는 대신 그 함수로 이동한다. */
export default function SlideLink({ isBack = false, onSlide, ...props }) {
  const navigate = useNavigate();
  const { to, state, replace } = props;

  function handleClick(event) {
    // 새 탭으로 열기 등은 브라우저에 맡긴다
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    slideToPage(onSlide ?? (() => navigate(to, { state, replace })), isBack);
  }

  return <Link {...props} onClick={handleClick} />;
}
