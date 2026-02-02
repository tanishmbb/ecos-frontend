// src/components/navbar/UserNavbar.tsx

import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  Search,
  Settings,
  LogOut,
  User as UserIcon,
  Shield,
  Ticket,
} from "lucide-react";

import { useAuth } from "@auth/hooks";
import { useCommunity } from "@community/hooks";
// ThemeToggle removed
import { useTheme } from "../../context/ThemeContext";
import { Moon, Sun } from "lucide-react";

interface UserNavbarProps {
  unreadNotifications?: number;
}

export default function UserNavbar({
  unreadNotifications = 0,
}: UserNavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const {
    memberships,
    activeMembership,
    switchCommunity,
    isLoading: isCommunityLoading,
  } = useCommunity();

  const [searchQuery, setSearchQuery] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <nav className="sticky top-0 z-50 w-full bg-theme-primary/80 backdrop-blur-xl border-b border-theme-primary">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        {/* LEFT: Logo & Brand */}
        <div className="flex items-center gap-8">
          <Link to="/app/dashboard" className="flex items-center gap-2 group">
            <div className="h-8 w-8 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-purple-900/30 group-hover:scale-105 transition-transform">
              C
            </div>
            <span className="font-bold text-lg text-theme-primary hidden md:block tracking-wide">
              e-COS
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            <Link
              to="/app/dashboard"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive("/app/dashboard")
                  ? "bg-theme-card text-theme-primary"
                  : "text-theme-muted hover:text-theme-primary hover:bg-theme-card-hover"
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/cos"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive("/cos")
                  ? "bg-theme-card text-theme-primary"
                  : "text-theme-muted hover:text-theme-primary hover:bg-theme-card-hover"
              }`}
            >
              Communities
            </Link>
            <Link
              to="/app/certificates"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive("/app/certificates")
                  ? "bg-theme-card text-theme-primary"
                  : "text-theme-muted hover:text-theme-primary hover:bg-theme-card-hover"
              }`}
            >
              Certificates
            </Link>
            <Link
              to="/app/governance"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive("/app/governance")
                  ? "bg-theme-card text-theme-primary"
                  : "text-theme-muted hover:text-theme-primary hover:bg-theme-card-hover"
              }`}
            >
              Governance
            </Link>
            <Link
              to="/app/projects"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive("/app/projects")
                  ? "bg-theme-card text-theme-primary"
                  : "text-theme-muted hover:text-theme-primary hover:bg-theme-card-hover"
              }`}
            >
              Projects
            </Link>
          </div>
        </div>

        {/* CENTER: Search Bar (Hidden on Mobile) */}
        <div className="hidden lg:flex flex-1 max-w-sm mx-auto">
          <div className="relative w-full group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted group-focus-within:text-purple-400 transition-colors" />
            <input
              type="text"
              placeholder="Search communities, events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-theme-secondary border border-theme-primary rounded-full pl-10 pr-4 py-2 text-sm text-theme-primary focus:outline-none focus:bg-theme-card focus:border-purple-500/50 transition-all placeholder:text-theme-muted"
            />
          </div>
        </div>

        {/* RIGHT: Actions */}
        <div className="flex items-center gap-3 md:gap-4">
          {/* Community Switcher */}
          {!isCommunityLoading && memberships.length > 0 && (
            <div className="relative hidden sm:block">
              <select
                value={activeMembership?.id}
                onChange={(e) => {
                  const m = memberships.find(
                    (mem) => mem.id === Number(e.target.value),
                  );
                  if (m) switchCommunity(m);
                }}
                className="bg-theme-secondary hover:bg-theme-card-hover border border-theme-primary rounded-lg pl-3 pr-8 py-1.5 text-xs font-medium text-theme-muted focus:outline-none cursor-pointer appearance-none transition-colors max-w-37.5 truncate"
              >
                {memberships.map((m) => (
                  <option
                    key={m.id}
                    value={m.id}
                    className="bg-theme-card text-theme-primary"
                  >
                    {m.community_name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-theme-muted pointer-events-none" />
            </div>
          )}

          <div className="h-6 w-px bg-theme-primary hidden sm:block" />

          {/* Notifications */}
          <button
            onClick={() => navigate("/app/notifications")}
            className="relative p-2 rounded-full text-theme-muted hover:text-theme-primary hover:bg-theme-card-hover transition group"
          >
            <Bell className="w-5 h-5 group-hover:scale-105 transition-transform" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-black" />
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-1 pr-2 rounded-full hover:bg-theme-card-hover border border-transparent hover:border-theme-primary transition"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shadow-inner">
                {user?.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt=""
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  user?.username?.charAt(0).toUpperCase()
                )}
              </div>
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-theme-secondary border border-theme-primary rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                {/* User Header */}
                <div className="px-3 py-3 mb-2 border-b border-theme-primary">
                  <p className="font-bold text-theme-primary truncate">
                    {user?.username}
                  </p>
                  <p className="text-xs text-theme-muted truncate">
                    {user?.email}
                  </p>
                </div>

                {/* Menu Items */}
                <div className="space-y-1">
                  {(user?.role === "organizer" || user?.role === "admin") && (
                    <button
                      onClick={() => navigate("/app/organizer")}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-purple-400 hover:bg-purple-900/10 hover:text-purple-300 rounded-lg transition"
                    >
                      <Shield className="w-4 h-4" />
                      Organizer Panel
                    </button>
                  )}

                  <button
                    onClick={() => navigate("/app/profile")}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-theme-muted hover:bg-theme-card-hover hover:text-theme-primary rounded-lg transition"
                  >
                    <UserIcon className="w-4 h-4" />
                    My Profile
                  </button>

                  <button
                    onClick={() => navigate("/app/registrations")}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-theme-muted hover:bg-theme-card-hover hover:text-theme-primary rounded-lg transition"
                  >
                    <Ticket className="w-4 h-4" />
                    My Tickets
                  </button>

                  <button
                    onClick={() => navigate("/app/settings")}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-theme-muted hover:bg-theme-card-hover hover:text-theme-primary rounded-lg transition"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                </div>

                <div className="mt-2 pt-2 border-t border-theme-primary space-y-1">
                  <ThemeMenuItem />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function ThemeMenuItem() {
  const { theme, toggleTheme } = useTheme();
  /* Icons are imported at top level */

  return (
    <button
      onClick={toggleTheme}
      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-theme-muted hover:bg-theme-card-hover hover:text-theme-primary rounded-lg transition"
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4 text-yellow-400" />
      ) : (
        <Moon className="w-4 h-4 text-indigo-400" />
      )}
      {theme === "dark" ? "Light Mode" : "Dark Mode"}
    </button>
  );
}
