import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  TrendingUp,
} from "lucide-react";

export default function OrganizerNavbar() {
  const location = useLocation();
  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const navItems = [
    {
      label: "Overview",
      path: "/app/organizer",
      icon: LayoutDashboard,
      exact: true,
    },
    { label: "Events", path: "/app/organizer/events", icon: Calendar },
    { label: "Members", path: "/app/organizer/community/members", icon: Users },
    { label: "Analytics", path: "/app/organizer/analytics", icon: TrendingUp },
    { label: "Settings", path: "/app/organizer/community", icon: Settings },
  ];

  return (
    <nav className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 mb-6 overflow-x-auto">
      {navItems.map((item) => {
        const active = item.exact
          ? location.pathname === item.path
          : isActive(item.path);

        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              active
                ? "bg-white/10 text-white shadow-sm"
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <item.icon
              className={`w-4 h-4 ${active ? "text-purple-400" : ""}`}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
