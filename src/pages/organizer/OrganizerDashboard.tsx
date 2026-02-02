// src/pages/OrganizerDashboard.tsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import { useCommunity } from "@community/hooks";
import { getOrganizerSummary } from "@api/organizer.api";
import type { OrganizerSummary } from "@models/organizer";

/* ---------------- COMPONENT ---------------- */

export default function OrganizerDashboard() {
  const navigate = useNavigate();
  const { activeMembership } = useCommunity();

  const [stats, setStats] = useState<OrganizerSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeMembership) {
      setLoading(false);
      setStats(null);
      return;
    }

    const communityId = activeMembership.community;

    let cancelled = false;
    setLoading(true);
    setError(null);

    async function loadStats() {
      try {
        const summary = await getOrganizerSummary(communityId);
        if (!cancelled) {
          setStats(summary);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load organizer data.");
        }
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
  }, [activeMembership]);

  /* ---------------- STATES ---------------- */

  if (!activeMembership) {
    return (
      <div className="flex flex-col gap-4 h-[60vh] items-center justify-center text-theme-muted">
        <p>Select a community to manage.</p>
        <Button onClick={() => navigate("/app/organizer/create-community")}>
          Create New Community
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-theme-muted">
        Loading organizer overview…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-red-400">
        {error}
      </div>
    );
  }

  if (!stats) return null;

  /* ---------------- RENDER ---------------- */

  return (
    <div className="space-y-10 pb-24">
      {/* HEADER */}
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-theme-primary">
          {activeMembership.community_name}
        </h1>
        <p className="text-sm text-theme-muted capitalize">
          Role: {activeMembership.role}
        </p>
      </header>
      {/* STATS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard label="Total Events" value={stats.total_events} />
        <StatCard label="Upcoming Events" value={stats.upcoming_events} />
        <StatCard label="Registrations" value={stats.total_registrations} />
      </section>
      {/* ACTIONS */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-theme-primary mb-4">
          Organizer Actions
        </h2>

        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            variant="secondary"
            onClick={() => navigate("/app/organizer/events/create")}
            className="flex-1"
          >
            Create Event
          </Button>

          <Button
            variant="ghost"
            onClick={() => navigate("/app/organizer/events")}
            className="flex-1 bg-theme-card hover:bg-theme-card-hover text-theme-primary"
          >
            View Events
          </Button>

          <Button
            variant="ghost"
            onClick={() => navigate("/app/organizer/community/members")}
            className="flex-1 bg-theme-card hover:bg-theme-card-hover text-theme-primary"
          >
            Members
          </Button>

          <Button
            variant="ghost"
            onClick={() => navigate("/app/organizer/community")}
            className="flex-1 bg-theme-card hover:bg-theme-card-hover text-theme-primary"
          >
            Settings
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate("/app/organizer/analytics")}
            className="flex-1 bg-theme-card hover:bg-theme-card-hover text-theme-primary flex-col h-auto py-2 gap-1"
          >
            <span className="font-semibold">Analytics</span>
            <span className="text-xs text-theme-muted font-normal">
              View Trends
            </span>
          </Button>
        </div>
      </Card>
      {/* EMPTY STATE */}
      {stats.total_events === 0 && (
        <Card className="text-center text-theme-muted border-dashed p-8">
          <p className="mb-4">
            You haven’t created any events in this community yet.
          </p>
          <Button onClick={() => navigate("/app/organizer/events/create")}>
            Create your first event
          </Button>
        </Card>
      )}
    </div>
  );
}

/* ---------------- SMALL UI ---------------- */

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-6">
      <div className="text-3xl font-bold text-theme-primary mb-1">{value}</div>
      <div className="text-xs uppercase tracking-wide text-theme-muted">
        {label}
      </div>
    </Card>
  );
}
