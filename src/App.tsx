// src/App.tsx

import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";

import { AppRouter } from "./router";
import { useAuth } from "@auth/hooks";

function AppContent() {
  const { logout } = useAuth();

  useEffect(() => {
    // Session restoration is handled automatically by Supabase onAuthStateChange
    // in the useAuth hook. We only need to handle logout events here.
    const handleLogout = () => logout();
    window.addEventListener("auth-logout", handleLogout);
    return () => window.removeEventListener("auth-logout", handleLogout);
  }, [logout]);

  return (
    <>
      <AppRouter />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
