// src/components/dashboard/DashboardStats.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Award, CheckCircle } from "lucide-react";

import {
  fetchUpcomingEvents,
  fetchPastEvents,
  fetchMyCertificates,
} from "api/dashboard.api";

interface DashboardStatsState {
  upcoming: number;
  certificates: number;
  past: number;
}

export default function DashboardStats() {
  const [stats, setStats] = useState<DashboardStatsState>({
    upcoming: 0,
    certificates: 0,
    past: 0,
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const [upcomingEvents, certificates, pastEvents] = await Promise.all([
          fetchUpcomingEvents(),
          fetchMyCertificates(),
          fetchPastEvents(),
        ]);

        if (cancelled) return;

        setStats({
          upcoming: upcomingEvents.length,
          certificates: certificates.length,
          past: pastEvents.length,
        });
      } catch {
        // silent fail → UX unchanged (same as before)
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const statItems = [
    {
      label: "Upcoming Events",
      value: stats.upcoming,
      Icon: Calendar,
      color: "from-blue-500/20 to-cyan-500/5",
      border: "border-blue-500/20",
      text: "text-blue-400",
      bgIcon: "bg-blue-500/10",
      link: "/cos",
    },
    {
      label: "Certificates Earned",
      value: stats.certificates,
      Icon: Award,
      color: "from-purple-500/20 to-pink-500/5",
      border: "border-purple-500/20",
      text: "text-purple-400",
      bgIcon: "bg-purple-500/10",
      link: "/app/certificates",
    },
    {
      label: "Events Attended",
      value: stats.past,
      Icon: CheckCircle,
      color: "from-emerald-500/20 to-green-500/5",
      border: "border-emerald-500/20",
      text: "text-emerald-400",
      bgIcon: "bg-emerald-500/10",
      link: "/app/profile",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl animate-pulse"
            style={{
              backgroundColor: "var(--bg-card)",
              border: "1px solid var(--border-primary)",
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
      {statItems.map((item, i) => (
        <Link
          to={item.link}
          key={i}
          className={`
            group relative overflow-hidden rounded-2xl border ${item.border}
            bg-gradient-to-br ${item.color}
            p-4 transition-all duration-300
            hover:-translate-y-1 hover:shadow-lg hover:shadow-black/20
            hover:border-opacity-50
          `}
        >
          {/* Subtle Glow */}
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors" />

          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p
                className="text-xs font-medium mb-1 transition-colors"
                style={{ color: "var(--text-muted)" }}
              >
                {item.label}
              </p>
              <h3
                className="text-3xl font-bold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {item.value}
              </h3>
            </div>
            <div
              className={`p-2.5 rounded-xl ${item.bgIcon} ${item.text} border border-white/5 group-hover:scale-110 transition-transform`}
            >
              <item.Icon className="w-5 h-5" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
