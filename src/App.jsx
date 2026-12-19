import { useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { bindSharedSession, subscribeToSessionRequired } from "./api/authInterceptor.js";
import Splash from "./pages/start/Splash.jsx";
import Onboarding from "./pages/start/Onboarding.jsx";
import Start from "./pages/start/Start.jsx";
import Login from "./pages/auth/Login.jsx";
import SignupTerms from "./pages/auth/SignupTerms.jsx";
import Signup from "./pages/auth/Signup.jsx";
import SignupDone from "./pages/auth/SignupDone.jsx";
import SessionExpired from "./pages/auth/SessionExpired.jsx";

import RequireAuth from "./components/auth/RequireAuth.jsx";
import MySettings from "./pages/member/MySettings.jsx";
import MajuHome from "./pages/chat/MajuHome.jsx";
import ChatRoom from "./pages/chat/ChatRoom.jsx";

//RequireAuth는 인증이 필요하도록 가드를 하는것 추후 개발할때 추가하면 된다.

// 화면 주소(경로)와 화면 컴포넌트를 연결해요
export default function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = subscribeToSessionRequired(() => {
      navigate("/session-expired", { replace: true });
    });
    bindSharedSession();
    return unsubscribe;
  }, [navigate]);
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/start" element={<Start />} />
      <Route path="/login" element={<Login />} />
      <Route path="/session-expired" element={<SessionExpired />} />
      <Route path="/signup/terms" element={<SignupTerms />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/signup-done" element={<SignupDone />} />
      <Route path="/maju" element={<MajuHome />} />
      <Route path="/chat-rooms/:roomId" element={<ChatRoom />} />
      {import.meta.env.DEV && (
        <>
          <Route path="/dev/maju" element={<MajuHome isPreview />} />
          <Route path="/dev/chat-rooms/:roomId" element={<ChatRoom isPreview />} />
        </>
      )}
      <Route path="/my" element={<MySettings />} />
      <Route path="/my/profile" element={<MySettings />} />
      <Route path="/my/interests" element={<MySettings />} />
      <Route element={<RequireAuth />}>
        <Route path="/my" element={<MySettings />} />
        <Route path="/my/profile" element={<MySettings />} />
        <Route path="/my/profile/edit" element={<MySettings />} />
        <Route path="/my/interests" element={<MySettings />} />
      </Route>
    </Routes>
  );
}
