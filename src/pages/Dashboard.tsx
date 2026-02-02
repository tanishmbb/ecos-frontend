// src/pages/Dashboard.tsx

import { useCommunity } from "@community/hooks";
import { Link } from "react-router-dom";
import Feed from "@components/feed/Feed";
import DashboardStats from "@components/dashboard/DashboardStats";
import DashboardQuickActions from "@components/dashboard/DashboardQuickActions";

export default function DashboardPage() {
  const { memberships, isLoading } = useCommunity();

  const safeMemberships = memberships ?? [];

  // 1. Loading State
  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <div className="text-gray-500 font-medium animate-pulse">
            Loading your dashboard...
          </div>
        </div>
      </div>
    );
  }

  // 2. Initial Setup State (if no communities)
  if (safeMemberships.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-in fade-in zoom-in duration-500 px-4">
        <div className="relative">
          <div className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full" />
          <div className="relative p-8 rounded-2xl bg-white/5 border border-white/10 shadow-2xl shadow-purple-900/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-16 w-16 text-purple-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
        </div>

        <div className="max-w-md mx-auto">
          <h2 className="text-3xl font-bold text-white mb-3">Welcome to COS</h2>
          <p className="text-gray-400 leading-relaxed">
            Your unified feed is waiting. Join your first community to see
            events, updates, and opportunities.
          </p>
        </div>

        <Link
          to="/cos"
          className="px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold transition-all shadow-lg hover:shadow-purple-500/25 hover:-translate-y-0.5 active:scale-95"
        >
          Explore Communities
        </Link>
      </div>
    );
  }

  // 3. Main Dashboard
  return (
    <div
      className="min-h-screen p-4 sm:p-6 lg:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500"
      style={{
        backgroundColor: "var(--bg-primary)",
        color: "var(--text-primary)",
      }}
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8 items-start">
        {/* --- LEFT MAIN COLUMN --- */}
        <div className="lg:col-span-3 space-y-8">
          {/* Stats Section */}
          <section>
            <h2
              className="text-lg font-bold mb-4 flex items-center gap-2"
              style={{ color: "var(--text-primary)" }}
            >
              <span className="w-1 h-5 bg-purple-500 rounded-full" />
              Overview
            </h2>
            <DashboardStats />
          </section>

          {/* Feed */}
          <section>
            <h2
              className="text-lg font-bold mb-4 flex items-center gap-2"
              style={{ color: "var(--text-primary)" }}
            >
              <span className="w-1 h-5 bg-green-500 rounded-full" />
              Your Feed
            </h2>
            <div className="max-w-3xl">
              <Feed />
            </div>
          </section>
        </div>

        {/* --- RIGHT SIDEBAR COLUMN --- */}
        <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-24">
          {/* Quick Actions */}
          <section>
            <h2
              className="text-lg font-bold mb-4 flex items-center gap-2"
              style={{ color: "var(--text-primary)" }}
            >
              <span className="w-1 h-5 bg-blue-500 rounded-full" />
              Quick Actions
            </h2>
            <DashboardQuickActions />
          </section>

          {/* (Placeholder for future sidebar items) */}
          <div
            className="p-4 rounded-xl text-center"
            style={{
              backgroundColor: "var(--bg-card)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              More widgets coming soon...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
