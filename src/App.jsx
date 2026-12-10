import { Routes, Route } from "react-router-dom";
import Splash from "./pages/Splash.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Start from "./pages/Start.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import SignupDone from "./pages/SignupDone.jsx";

// 화면 주소(경로)와 화면 컴포넌트를 연결해요
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/start" element={<Start />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/signup-done" element={<SignupDone />} />
    </Routes>
  );
}
