import { Outlet } from "react-router-dom";
import UserNavbar from "@components/navbar/UserNavbar";

export default function UserLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <UserNavbar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
    </div>
  );
}
