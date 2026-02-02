import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  TrendingUp,
  Plus,
  ArrowLeft,
} from "lucide-react";

export default function OrganizerNavbar() {
  const location = useLocation();
  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const subNavItems = [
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
    <div className="sticky top-0 z-50 bg-theme-primary/80 backdrop-blur-xl border-b border-theme-primary">
      {/* 🔹 PRIMARY NAVBAR */}
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          to="/app/organizer"
          className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
        >
          COS Organizer
        </Link>

        <div className="flex items-center gap-8">
          <Link
            to="/app/dashboard"
            className="text-sm font-medium text-theme-muted hover:text-theme-primary transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to App
          </Link>

          <Link
            to="/app/organizer/events/create"
            className="flex items-center gap-2 px-4 py-2 bg-theme-inverse text-theme-inverse rounded-full text-sm font-bold hover:bg-neutral-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </Link>
          <Link
            to="/app/organizer/create-community"
            className="text-sm font-medium text-theme-muted hover:text-theme-primary transition-colors flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            New Community
          </Link>
        </div>
      </div>

      {/* 🔹 SECONDARY SUB-NAVBAR */}
      <div className="border-t border-theme-primary bg-theme-secondary/50">
        <div className="max-w-7xl mx-auto px-6 h-12 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {subNavItems.map((item) => {
            const active = item.exact
              ? location.pathname === item.path
              : isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? "text-theme-primary bg-theme-card shadow-sm"
                    : "text-theme-muted hover:text-theme-primary hover:bg-theme-card-hover"
                }`}
              >
                <item.icon
                  className={`w-4 h-4 ${active ? "text-purple-400" : ""}`}
                />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
