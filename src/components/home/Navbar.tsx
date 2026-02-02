// src/components/home/Navbar.tsx

import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "/src/assets/logo.png";
import { useAuth } from "@auth/hooks";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();

  // Close menu when route changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [location]);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Helper to close menu on click
  const handleNav = () => setOpen(false);

  return (
    <>
      <nav
        className={`fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl rounded-2xl sm:rounded-full border transition-all duration-300 ${
          scrolled || open
            ? "bg-theme-primary/90 backdrop-blur-xl border-theme-primary shadow-2xl shadow-purple-900/10"
            : "bg-theme-primary/60 backdrop-blur-md border-theme-secondary"
        }`}
      >
        <div className="relative mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          {/* LEFT: Brand Logo + Links */}
          <div className="flex items-center gap-6 sm:gap-8">
            {/* Brand */}
            <Link
              to="/"
              onClick={handleNav}
              className="flex items-center gap-2 sm:gap-3 group"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                <img
                  src={logo}
                  alt="Logo"
                  className="relative h-7 sm:h-8 w-auto object-contain transition-transform group-hover:scale-105"
                />
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                FORENNA
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-6">
              <NavLink to="/cos" label="Communities" />
              <NavLink to="/verify" label="Verify" />
            </div>
          </div>

          {/* CENTER: E-COS Title */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none hidden sm:block">
            <span className="text-lg md:text-xl font-bold tracking-widest text-theme-muted/50 group-hover:text-theme-primary transition-colors">
              E-COS
            </span>
          </div>

          {/* RIGHT: Login/Logout Button (Desktop) */}
          <div className="hidden md:flex items-center gap-4">
            {!isAuthenticated ? (
              <Link
                to="/login"
                className="rounded-full bg-theme-inverse text-theme-inverse px-5 sm:px-6 py-2 sm:py-2.5 text-sm font-bold hover:bg-neutral-200 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-white/10"
              >
                Get Started
              </Link>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/app/dashboard"
                  className="text-sm font-bold text-theme-primary hover:text-purple-400 transition-colors"
                >
                  Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="text-sm font-medium text-theme-muted hover:text-theme-primary transition-colors relative group"
                >
                  Logout
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-red-500 transition-all group-hover:w-full" />
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: Mobile Toggle (Visible only on mobile) */}
          <button
            className="md:hidden text-theme-primary p-2 hover:bg-theme-card rounded-lg transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <div className="w-6 h-6 flex flex-col justify-center gap-1.5">
              <span
                className={`w-full h-0.5 bg-theme-primary transition-all ${
                  open ? "rotate-45 translate-y-2" : ""
                }`}
              />
              <span
                className={`w-full h-0.5 bg-theme-primary transition-all ${
                  open ? "opacity-0" : ""
                }`}
              />
              <span
                className={`w-full h-0.5 bg-theme-primary transition-all ${
                  open ? "-rotate-45 -translate-y-2" : ""
                }`}
              />
            </div>
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/95 pt-28 px-6 transition-all duration-300 ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col gap-6 text-center max-w-sm mx-auto">
          <Link
            to="/cos"
            onClick={handleNav}
            className="text-2xl font-bold text-white py-4 border-b border-white/10 hover:text-purple-400 transition-colors"
          >
            Communities
          </Link>

          <Link
            to="/verify"
            onClick={handleNav}
            className="text-2xl font-bold text-white py-4 border-b border-white/10 hover:text-purple-400 transition-colors"
          >
            Verify
          </Link>

          {!isAuthenticated ? (
            <Link
              to="/login"
              onClick={handleNav}
              className="mt-4 w-full bg-white text-black py-4 rounded-xl font-bold text-xl hover:bg-gray-200 transition-colors"
            >
              Login / Signup
            </Link>
          ) : (
            <div className="w-full space-y-4 mt-4">
              <Link
                to="/app/dashboard"
                onClick={handleNav}
                className="block w-full bg-theme-card text-theme-primary py-4 rounded-xl font-bold text-xl hover:bg-theme-card-hover transition-colors"
              >
                Dashboard
              </Link>
              <button
                onClick={() => {
                  handleNav();
                  logout();
                }}
                className="w-full bg-red-500/10 text-red-400 py-4 rounded-xl font-bold text-xl hover:bg-red-500/20 transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function NavLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="text-sm font-medium text-theme-muted hover:text-theme-primary transition-colors relative group"
    >
      {label}
      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-500 transition-all group-hover:w-full" />
    </Link>
  );
}
