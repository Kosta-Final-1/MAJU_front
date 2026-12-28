import { useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import useDocumentTitle from "./hooks/common/useDocumentTitle.js";
import { bindSharedSession, subscribeToSessionRequired } from "./api/authInterceptor.js";
import Splash from "./pages/start/Splash.jsx";
import Onboarding from "./pages/start/Onboarding.jsx";
import Start from "./pages/start/Start.jsx";
import Login from "./pages/auth/Login.jsx";
import SignupTerms from "./pages/auth/SignupTerms.jsx";
import Signup from "./pages/auth/Signup.jsx";
import SignupDone from "./pages/auth/SignupDone.jsx";
import PasswordReset from "./pages/auth/PasswordReset.jsx";
import SessionExpired from "./pages/auth/SessionExpired.jsx";
import NotFound from "./pages/common/NotFound.jsx";
import PersonaBasicInfo from "./pages/persona/PersonaBasicInfo.jsx";
import PersonaCreateStart from "./pages/persona/PersonaCreateStart.jsx";
import PersonaSpeechStyle from "./pages/persona/PersonaSpeechStyle.jsx";
import PersonaMoreInfo from "./pages/persona/PersonaMoreInfo.jsx";
import PersonaDays from "./pages/persona/PersonaDays.jsx";
import PersonaDayAdd from "./pages/persona/PersonaDayAdd.jsx";
import PersonaProfilePreview from "./pages/persona/PersonaProfilePreview.jsx";
import PersonaChatPreview from "./pages/persona/PersonaChatPreview.jsx";
import PersonaCreated from "./pages/persona/PersonaCreated.jsx";
import PersonaSettings from "./pages/persona/settings/PersonaSettings.jsx";
import PersonaSettingsAlbum from "./pages/persona/settings/PersonaSettingsAlbum.jsx";
import PersonaSettingsBasic from "./pages/persona/settings/PersonaSettingsBasic.jsx";
import PersonaSettingsKakao from "./pages/persona/settings/PersonaSettingsKakao.jsx";
import PersonaSettingsMore from "./pages/persona/settings/PersonaSettingsMore.jsx";
import PersonaSettingsPreview from "./pages/persona/settings/PersonaSettingsPreview.jsx";
import PersonaSettingsTone from "./pages/persona/settings/PersonaSettingsTone.jsx";

import RequireAuth from "./components/auth/RequireAuth.jsx";
import MyDayAdd from "./pages/member/MyDayAdd.jsx";
import MyDays from "./pages/member/MyDays.jsx";
import MyHome from "./pages/member/MyHome.jsx";
import MyLeave from "./pages/member/MyLeave.jsx";
import MySubscription from "./pages/subscription/MySubscription.jsx";
import PaymentHistory from "./pages/subscription/PaymentHistory.jsx";
import PersonaPick from "./pages/subscription/PersonaPick.jsx";
import BillingSuccess from "./pages/subscription/BillingSuccess.jsx";
import BillingFail from "./pages/subscription/BillingFail.jsx";
import MySettings from "./pages/member/MySettings.jsx";
import MajuHome from "./pages/chat/MajuHome.jsx";
import Welcome from "./pages/welcome/Welcome.jsx";
import WelcomeMyInfo from "./pages/welcome/WelcomeMyInfo.jsx";
import ChatRoom from "./pages/chat/ChatRoom.jsx";
import PopupGallery from "./pages/popup/PopupGallery.jsx";
import ToneSearchWatcher from "./components/persona/ToneSearchWatcher.jsx";
import PushMessageToast from "./components/push/PushMessageToast.jsx";
import PushTokenSync from "./components/push/PushTokenSync.jsx";

//RequireAuth는 인증이 필요하도록 가드를 하는것 추후 개발할때 추가하면 된다.

// 화면 주소(경로)와 화면 컴포넌트를 연결해요
export default function App() {
  const navigate = useNavigate();
  // 화면마다 탭 제목을 "MAJU | 화면 이름"으로 바꾼다. 이름 목록은 utils/common/pageTitles.js에 있다.
  useDocumentTitle();

  useEffect(() => {
    const unsubscribe = subscribeToSessionRequired(() => {
      navigate("/session-expired", { replace: true });
    });
    bindSharedSession();
    return unsubscribe;
  }, [navigate]);
  return (
    <>
      {/* 로그인하면 이 기기를 푸시 대상으로 등록한다. 홈과 채팅방도 RequireAuth 밖이라 모든 화면에 둔다. */}
      <PushTokenSync />
      {/* 화면을 보고 있을 때 온 푸시를 토스트로 보여준다. 홈과 채팅방도 RequireAuth 밖이라 모든 화면에 둔다. */}
      <PushMessageToast />
      {/* 카톡 말투 찾기가 끝나면 어느 화면에서든 팝업으로 알린다. */}
      <ToneSearchWatcher />
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/start" element={<Start />} />
        <Route path="/login" element={<Login />} />
        <Route path="/password-reset" element={<PasswordReset />} />
        <Route path="/session-expired" element={<SessionExpired />} />
        <Route path="/signup/terms" element={<SignupTerms />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/signup-done" element={<SignupDone />} />
        <Route path="/maju" element={<MajuHome />} />
        <Route path="/chat-rooms/:roomId" element={<ChatRoom />} />
        {import.meta.env.DEV && (
          <>
            <Route path="/dev/popups" element={<PopupGallery />} />
            <Route path="/dev/maju" element={<MajuHome isPreview />} />
            <Route path="/dev/chat-rooms/:roomId" element={<ChatRoom isPreview />} />
          </>
        )}
        <Route element={<RequireAuth />}>
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/welcome/my-info" element={<WelcomeMyInfo />} />
          <Route path="/my" element={<MyHome />} />
          <Route path="/my/settings" element={<MySettings />} />
          <Route path="/my/days" element={<MyDays />} />
          <Route path="/my/days/new" element={<MyDayAdd />} />
          <Route path="/my/days/:memoryId/edit" element={<MyDayAdd />} />
          <Route path="/my/leave" element={<MyLeave />} />
          <Route path="/my/subscription" element={<MySubscription />} />
          <Route path="/my/subscription/history" element={<PaymentHistory />} />
          <Route path="/my/subscription/personas" element={<PersonaPick />} />
          {/* 토스 카드 등록창이 끝나면 돌아오는 주소. 성공 화면에서 실제로 결제한다. */}
          <Route path="/my/subscription/billing/success" element={<BillingSuccess />} />
          <Route path="/my/subscription/billing/fail" element={<BillingFail />} />
          <Route path="/my/profile" element={<MySettings />} />
          <Route path="/my/profile/edit" element={<MySettings />} />
          <Route path="/personas/new/start" element={<PersonaCreateStart />} />
          <Route path="/personas/new" element={<PersonaBasicInfo key="new" />} />
          <Route path="/personas/drafts/:personaId/step/1" element={<PersonaBasicInfo key="draft" />} />
          <Route path="/personas/drafts/:personaId/step/2" element={<PersonaSpeechStyle />} />
          <Route path="/personas/drafts/:personaId/step/3" element={<PersonaMoreInfo />} />
          <Route path="/personas/drafts/:personaId/step/4" element={<PersonaDays />} />
          <Route path="/personas/drafts/:personaId/step/4/days/new" element={<PersonaDayAdd />} />
          <Route path="/personas/drafts/:personaId/step/4/days/:memoryId/edit" element={<PersonaDayAdd />} />
          <Route path="/personas/drafts/:personaId/step/5" element={<PersonaProfilePreview />} />
          <Route path="/personas/drafts/:personaId/chat-preview" element={<PersonaChatPreview />} />
          <Route path="/personas/:personaId/created" element={<PersonaCreated />} />
          <Route path="/personas/:personaId/settings" element={<PersonaSettings />} />
          <Route path="/personas/:personaId/settings/basic" element={<PersonaSettingsBasic />} />
          <Route path="/personas/:personaId/settings/tone" element={<PersonaSettingsTone />} />
          <Route path="/personas/:personaId/settings/more" element={<PersonaSettingsMore />} />
          <Route path="/personas/:personaId/settings/kakao" element={<PersonaSettingsKakao />} />
          <Route path="/personas/:personaId/settings/days" element={<PersonaDays isSettings />} />
          <Route path="/personas/:personaId/settings/days/new" element={<PersonaDayAdd isSettings />} />
          <Route path="/personas/:personaId/settings/days/:memoryId/edit" element={<PersonaDayAdd isSettings />} />
          <Route path="/personas/:personaId/settings/album" element={<PersonaSettingsAlbum />} />
          <Route path="/personas/:personaId/settings/preview" element={<PersonaSettingsPreview />} />
        </Route>
        {/* 위 어느 주소와도 맞지 않으면 여기로 온다. 로그인과 상관없이 보여준다. */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
