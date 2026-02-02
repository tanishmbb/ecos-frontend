import { Outlet, useOutletContext } from "react-router-dom";
import UserNavbar from "@components/navbar/UserNavbar";

interface DashboardContext {
  unreadNotifications: number;
}

export default function DashboardLayout() {
  const { unreadNotifications } = useOutletContext<DashboardContext>() || {
    unreadNotifications: 0,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* 🔹 DEDICATED USER NAVBAR */}
      <UserNavbar unreadNotifications={unreadNotifications} />

      {/* 🔹 MAIN CONTENT */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
