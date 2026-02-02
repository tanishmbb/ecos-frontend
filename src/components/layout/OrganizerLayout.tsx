import { Outlet } from "react-router-dom";
import OrganizerNavbar from "@components/navbar/OrganizerNavbar";

export default function OrganizerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <OrganizerNavbar />
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
