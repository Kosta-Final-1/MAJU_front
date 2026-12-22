import { useSyncExternalStore } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { getAccessToken, subscribeToSession } from "../../api/authInterceptor.js";
import LoginRequired from "./LoginRequired.jsx";
import PushTokenSync from "../push/PushTokenSync.jsx";
import PushMessageToast from "../push/PushMessageToast.jsx";

export default function RequireAuth() {
  const token = useSyncExternalStore(subscribeToSession, getAccessToken);
  const { pathname, search, hash } = useLocation();

  if (!token) {
    return <LoginRequired returnTo={{ pathname, search, hash }} />;
  }

  return (
    <>
      <PushTokenSync />
      <PushMessageToast />
      <Outlet key={token} />
    </>
  );
}
