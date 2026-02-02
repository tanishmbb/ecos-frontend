// src/components/layout/AppShell.tsx

import { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@auth/hooks";
import { useCommunity } from "@community/hooks";
import { getMyNotifications } from "@api/notifications.api";

export default function AppShell() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { loadCommunities } = useCommunity();

  const [unreadCount, setUnreadCount] = useState<number>(0);
  const didLoadCommunities = useRef(false);

  /* ---------------- LOAD COMMUNITIES (ONCE) ---------------- */
  useEffect(() => {
    if (!didLoadCommunities.current) {
      didLoadCommunities.current = true;
      loadCommunities();
    }
  }, [loadCommunities]);

  /* ---------------- LOAD NOTIFICATIONS ---------------- */
  useEffect(() => {
    let cancelled = false;

    async function loadNotifications() {
      try {
        const notifications = await getMyNotifications(true);
        if (!cancelled && Array.isArray(notifications)) {
          setUnreadCount(notifications.length);
        }
      } catch {
        if (!cancelled) setUnreadCount(0);
      }
    }

    loadNotifications();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------- GLOBAL LOGOUT EVENT ---------------- */
  useEffect(() => {
    function handleLogout() {
      logout();
      navigate("/login");
    }

    window.addEventListener("auth-logout", handleLogout);
    return () => {
      window.removeEventListener("auth-logout", handleLogout);
    };
  }, [logout, navigate]);

  return <Outlet context={{ unreadNotifications: unreadCount }} />;
}
