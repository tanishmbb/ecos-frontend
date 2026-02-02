import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Shield,
  Award,
  Edit2,
  LogOut,
  Briefcase,
  Zap,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "@auth/hooks";
import { useCommunity } from "@community/hooks";
import { fetchUpcomingEvents } from "@api/dashboard.api";
import { fetchUserAccomplishments } from "@api/users.api";
import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import type { Accomplishment } from "@models/user";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { memberships } = useCommunity();

  const [upcomingCount, setUpcomingCount] = useState(0);
  const [accomplishments, setAccomplishments] = useState<Accomplishment[]>([]);
  const [loadingAccomplishments, setLoadingAccomplishments] = useState(true);

  /* ---------------- LOAD STATS ---------------- */
  useEffect(() => {
    if (!user) return;

    let mounted = true;

    async function loadStats() {
      try {
        const [upcoming, accData] = await Promise.all([
          fetchUpcomingEvents(),
          fetchUserAccomplishments(user!.id),
        ]);

        if (!mounted) return;

        setUpcomingCount(upcoming.length);
        setAccomplishments(accData);
      } catch (error: unknown) {
        console.error("Failed to load profile stats", error);
      } finally {
        if (mounted) setLoadingAccomplishments(false);
      }
    }

    loadStats();

    return () => {
      mounted = false;
    };
  }, [user]);

  /* ---------------- RENDER SAFETY ---------------- */
  if (!user) {
    return (
      <div
        className="flex h-[60vh] items-center justify-center"
        style={{ color: "var(--text-muted)" }}
      >
        Loading profile…
      </div>
    );
  }

  /* ---------------- DERIVED DATA ---------------- */
  const organizerCommunityCount = memberships.filter((m) =>
    ["owner", "admin", "organizer"].includes(m.role)
  ).length;

  const isGlobalOrganizer = user.role === "organizer" || user.role === "admin";

  // Intent & Skills (Safe access)
  const skills = user.skills || [];
  const domains = user.domains || [];

  /* ---------------- RENDER ---------------- */
  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-24 px-6 pt-10">
      {/* 1. HERO HEADER */}
      <div className="relative overflow-hidden rounded-3xl bg-black border border-white/10 p-8 md:p-12 shadow-2xl group">
        {/* Dynamic Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 via-black to-blue-900/20 opacity-50 group-hover:opacity-70 transition duration-700" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 blur-[100px] rounded-full pointer-events-none -mr-32 -mt-32" />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Avatar with Ring */}
          <div className="relative">
            <div className="h-32 w-32 md:h-40 md:w-40 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-600 p-[3px] shadow-2xl shadow-purple-900/40">
              <div className="h-full w-full rounded-full bg-black flex items-center justify-center text-5xl font-bold text-white overflow-hidden border-4 border-black">
                {user.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt={user.username}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.username.charAt(0).toUpperCase()
                )}
              </div>
            </div>
            {user.verified && (
              <div
                className="absolute bottom-2 right-2 bg-blue-500 text-white p-1.5 rounded-full border-4 border-black shadow-lg"
                title="Verified User"
              >
                <CheckCircle2 className="w-5 h-5 fill-white text-blue-500" />
              </div>
            )}
          </div>

          <div className="text-center md:text-left flex-1 min-w-0">
            <div className="flex flex-col md:flex-row items-center gap-4 mb-3">
              <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
                {user.username}
              </h1>
              <span
                className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${
                  user.role === "organizer"
                    ? "bg-purple-500/20 text-purple-300 border-purple-500/30"
                    : "bg-white/10 border-white/10 text-gray-300"
                }`}
              >
                {user.role}
              </span>
            </div>

            {/* INTENT STATEMENT */}
            {user.intent ? (
              <p className="text-lg md:text-xl text-gray-300 italic font-medium leading-relaxed max-w-2xl text-center md:text-left mb-6">
                "{user.intent}"
              </p>
            ) : (
              <p className="text-gray-500 italic mb-6">
                No mission statement yet.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-gray-400 mb-8">
              {user.institution && (
                <span className="flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-gray-500" />
                  {user.institution}
                </span>
              )}
              {user.degree && (
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-gray-500" />
                  {user.degree}
                </span>
              )}
              <span className="flex items-center gap-1.5 ">
                <Mail className="w-4 h-4 text-gray-500" />
                {user.email}
              </span>
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <Button
                variant="secondary"
                onClick={() => navigate("/app/settings")}
                className="flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                Edit Identity
              </Button>
              <Button
                variant="ghost"
                onClick={logout}
                className="bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>

          {/* KPI Stats */}
          <div className="grid grid-cols-3 gap-8 bg-white/5 p-6 rounded-2xl border border-white/5 backdrop-blur-md">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">
                {upcomingCount}
              </div>
              <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">
                Events
              </div>
            </div>
            <div className="text-center border-l border-white/10 pl-8">
              <div className="text-3xl font-bold text-purple-400 mb-1">
                {accomplishments.length}
              </div>
              <div className="text-[10px] text-purple-500/60 uppercase font-bold tracking-widest">
                Deeds
              </div>
            </div>
            <div className="text-center border-l border-white/10 pl-8">
              <div className="text-3xl font-bold text-yellow-400 mb-1">
                {user.points}
              </div>
              <div className="text-[10px] text-yellow-500/60 uppercase font-bold tracking-widest">
                Rep
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 2. LEFT COLUMN (4 cols) - Identity & Skills */}
        <div className="lg:col-span-4 space-y-6">
          {/* ABOUT */}
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-theme-primary">
              <User
                className="w-5 h-5"
                style={{ color: "var(--text-muted)" }}
              />
              About
            </h3>
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-theme-secondary">
              {user.bio || "No bio added."}
            </p>
          </Card>

          {/* SKILLS & DOMAINS */}
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-theme-primary">
              <Zap className="w-5 h-5 text-yellow-500" />
              Skills & Interests
            </h3>

            <div className="space-y-6">
              {skills.length > 0 && (
                <div>
                  <div className="text-xs text-gray-500 uppercase font-bold mb-2">
                    Technical Skills
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/20 text-xs font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {domains.length > 0 && (
                <div>
                  <div className="text-xs text-gray-500 uppercase font-bold mb-2">
                    Domains
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {domains.map((d) => (
                      <span
                        key={d}
                        className="px-2.5 py-1 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-medium"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {skills.length === 0 && domains.length === 0 && (
                <div className="text-gray-500 text-sm italic">
                  No skills listed yet.
                </div>
              )}
            </div>
          </Card>

          {/* ORGANIZER CTA */}
          {(isGlobalOrganizer || organizerCommunityCount > 0) && (
            <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 border border-purple-500/30 rounded-3xl p-6">
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-300" />
                Organizer Portal
              </h3>
              <p className="text-sm text-gray-300 mb-4">
                Access your dashboard to manage {organizerCommunityCount}{" "}
                communities.
              </p>
              <button
                onClick={() => navigate("/app/organizer")}
                className="w-full py-2.5 rounded-xl bg-white text-black text-sm font-bold hover:bg-gray-200 transition"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>

        {/* 3. RIGHT COLUMN (8 cols) - Ledger & Communities */}
        <div className="lg:col-span-8 space-y-8">
          {/* ACCOMPLISHMENTS LEDGER */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2 text-theme-primary">
              <Award className="w-5 h-5 text-green-400" />
              Contribution Ledger
            </h2>

            <div className="relative border-l border-white/10 ml-3 space-y-8 pb-4">
              {loadingAccomplishments ? (
                <div className="pl-8 text-gray-500">Loading ledger...</div>
              ) : accomplishments.length === 0 ? (
                <div className="pl-8 text-gray-500 italic">
                  No contributions recorded yet.
                </div>
              ) : (
                accomplishments.map((acc) => (
                  <div key={acc.id} className="relative pl-8 group">
                    {/* Timeline Dot */}
                    <div className="absolute left-[-5px] top-1.5 h-2.5 w-2.5 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 shadow-[0_0_10px_rgba(168,85,247,0.5)] group-hover:scale-125 transition-transform" />

                    <div className="bg-white/5 border border-white/5 rounded-2xl p-4 hover:bg-white/10 hover:border-white/10 transition duration-300">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                          {new Date(acc.timestamp).toLocaleDateString()}
                        </span>
                        <span className="text-xs bg-white/10 text-gray-300 px-2 py-0.5 rounded">
                          {acc.community_name}
                        </span>
                      </div>
                      <h4 className="text-white font-semibold text-lg mb-1">
                        {acc.verb.replace(".", " ")}
                      </h4>
                      <p className="text-gray-400 text-sm">
                        {acc.metadata?.event_title
                          ? String(acc.metadata.event_title)
                          : acc.metadata?.description
                          ? String(acc.metadata.description)
                          : "Contributed to the community"}
                      </p>
                      {typeof acc.metadata?.role === "string" && (
                        <div className="mt-3 inline-block px-3 py-1 rounded-full bg-green-500/20 text-green-300 text-xs font-bold border border-green-500/20">
                          Role: {acc.metadata.role}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* COMMUNITIES GRID */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-theme-primary">Tribes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {memberships.map((m) => (
                <div
                  key={m.id}
                  onClick={() => navigate(`/cos/${m.community_slug}`)}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-500/5 transition cursor-pointer group"
                >
                  <div className="h-12 w-12 rounded-xl bg-gray-800 flex items-center justify-center text-lg font-bold text-white shrink-0 group-hover:scale-110 transition-transform">
                    {m.community_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-white font-bold group-hover:text-purple-300 transition-colors">
                      {m.community_name}
                    </h3>
                    <p className="text-xs text-gray-500 capitalize">{m.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
