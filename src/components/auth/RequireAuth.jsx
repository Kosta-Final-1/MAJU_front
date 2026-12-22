import { useSyncExternalStore } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { getAccessToken, subscribeToSession } from "../../api/authInterceptor.js";
import LoginRequired from "./LoginRequired.jsx";
import PushTokenSync from "../push/PushTokenSync.jsx";

export default function RequireAuth() {
  const token = useSyncExternalStore(subscribeToSession, getAccessToken);
  const { pathname, search, hash } = useLocation();

  if (!token) {
    return <LoginRequired returnTo={{ pathname, search, hash }} />;
  }

  return (
    <>
      <PushTokenSync />
      <Outlet key={token} />
    </>
  );
}
