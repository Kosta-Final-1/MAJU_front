import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

const router = createBrowserRouter([{ path: "*", Component: App }]);

// 아이폰 홈 화면 앱에서는 이 빈 리스너가 없으면 터치가 화면까지 오지 않는다.
// 우주 화면에서 밀어도 우주인이 안 움직였다. 아무 일도 안 하지만 지우지 않는다.
const POINTER_EVENTS = ["pointerdown", "pointermove", "pointerup"];
POINTER_EVENTS.forEach((type) => {
  document.addEventListener(type, () => {}, { capture: true, passive: true });
});

createRoot(document.getElementById("root")).render(<RouterProvider router={router} />);
