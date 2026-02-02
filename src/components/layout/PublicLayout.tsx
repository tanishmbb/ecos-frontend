import { Outlet } from "react-router-dom";
import PublicNavbar from "@components/home/Navbar";
import { ShootingStars } from "@components/ui/ShootingStars";

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] relative">
      <ShootingStars />
      <PublicNavbar />
      <Outlet />
    </div>
  );
}
