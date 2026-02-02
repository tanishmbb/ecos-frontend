// src/pages/organizer/OrganizerEventsPage.tsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCommunity } from "@community/hooks";
import { getOrganizerEvents } from "@api/organizer.api";
import type { OrganizerEvent } from "@models/organizer";
import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";

/* ---------------- TYPES ---------------- */

type UIStatus = "draft" | "upcoming" | "completed";

interface UIOrganizerEvent {
  id: number;
  title: string;
  start_time: string;
  status: UIStatus;
  registrations: number;
}

/* ---------------- HELPERS ---------------- */

function mapStatus(status: OrganizerEvent["status"]): UIStatus {
  if (status === "draft") return "draft";
  if (status === "pending" || status === "approved") return "upcoming";
  return "completed";
}

/* ---------------- COMPONENT ---------------- */

export default function OrganizerEventsPage() {
  const navigate = useNavigate();
  const { activeMembership } = useCommunity();

  const [events, setEvents] = useState<UIOrganizerEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeMembership) {
      setLoading(false);
      setEvents([]);
      return;
    }

    const communityId = activeMembership.community;

    let cancelled = false;
    setLoading(true);
    setError(null);

    async function loadEvents() {
      try {
        const backendEvents = await getOrganizerEvents(communityId);
        if (cancelled) return;

        const mapped: UIOrganizerEvent[] = backendEvents.map((e) => ({
          id: e.id,
          title: e.title,
          start_time: e.start_time,
          status: mapStatus(e.status),
          registrations: 0, // backend does not expose this here
        }));

        setEvents(mapped);
      } catch {
        if (!cancelled) {
          setError("Unable to load events.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [activeMembership]);

  /* ---------------- NO COMMUNITY ---------------- */

  if (!activeMembership) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-gray-400">
        Select a community to manage events.
      </div>
    );
  }

  /* ---------------- LOADING ---------------- */

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-gray-400">
        Loading events…
      </div>
    );
  }

  /* ---------------- ERROR ---------------- */

  if (error) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-red-400">
        {error}
      </div>
    );
  }

  /* ---------------- EMPTY ---------------- */

  if (events.length === 0) {
    return (
      <Card className="max-w-4xl mx-auto py-20 text-center text-gray-400">
        <p className="mb-2">
          You haven’t created any events in this community yet.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Events help activate members and grow your community.
        </p>

        <Button onClick={() => navigate("/app/organizer/events/create")}>
          Create your first event
        </Button>
      </Card>
    );
  }

  /* ---------------- RENDER ---------------- */

  return (
    <div className="space-y-8 pb-24">
      {/* HEADER */}
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">
          Events · {activeMembership.community_name}
        </h1>

        <Button
          variant="secondary"
          onClick={() => navigate("/app/organizer/events/create")}
        >
          + Create Event
        </Button>
      </header>

      {/* EVENTS LIST */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((event) => (
          <Card
            key={event.id}
            className="p-6 flex flex-col justify-between hover:border-white/20 transition group"
          >
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">
                {event.title}
              </h3>

              <p className="text-sm text-gray-400 mb-3">
                {new Date(event.start_time).toLocaleDateString()}
              </p>

              <div className="flex items-center gap-4 text-sm text-gray-400">
                <span>Registrations: {event.registrations}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <StatusBadge status={event.status} />

              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/app/organizer/events/${event.id}`)}
                className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
              >
                Manage →
              </Button>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}

/* ---------------- SMALL UI ---------------- */

function StatusBadge({ status }: { status: UIStatus }) {
  const map: Record<UIStatus, string> = {
    draft: "bg-gray-600/20 text-gray-300",
    upcoming: "bg-green-600/20 text-green-300",
    completed: "bg-blue-600/20 text-blue-300",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${map[status]}`}
    >
      {status}
    </span>
  );
}
