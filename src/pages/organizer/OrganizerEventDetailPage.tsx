// src/pages/organizer/OrganizerEventDetailPage.tsx

import { useEffect, useState } from "react";
import {
  useParams,
  Outlet,
  Navigate,
  NavLink,
  useNavigate,
} from "react-router-dom";
import { EventProvider } from "@pages/organizer/context/EventContext";
import { getOrganizerEventDetail } from "@api/organizer.api";
import type { OrganizerEvent } from "@models/organizer";
import { Button } from "@components/ui/Button";
import { ArrowLeft } from "lucide-react";

export default function OrganizerEventDetailPage() {
  const { id } = useParams<{ id?: string }>();
  const eventId = Number(id);
  const isValidEventId = Boolean(id && Number.isInteger(eventId));
  const navigate = useNavigate();

  const [event, setEvent] = useState<OrganizerEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isValidEventId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadEvent() {
      try {
        const e = await getOrganizerEventDetail(eventId);
        if (!cancelled) {
          setEvent(e);
        }
      } catch {
        if (!cancelled) {
          setError("Event not found or access denied");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadEvent();

    return () => {
      cancelled = true;
    };
  }, [eventId, isValidEventId]);

  /* ---------------- ROUTE GUARD ---------------- */
  if (!isValidEventId) {
    return <Navigate to="/app/organizer/events" replace />;
  }

  /* ---------------- STATES ---------------- */
  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-gray-400">
        Loading event…
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-red-400">
        {error}
      </div>
    );
  }

  /* ---------------- UI HELPERS ---------------- */
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `block px-4 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? "bg-purple-600 text-white"
        : "text-gray-400 hover:text-white hover:bg-white/5"
    }`;

  /* ---------------- RENDER ---------------- */
  return (
    <EventProvider event={event}>
      <div className="pb-24">
        {/* HEADER */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/app/organizer/events")}
            className="w-10 h-10 rounded-full p-0 flex items-center justify-center bg-white/5 hover:bg-white/10 text-gray-400"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
              {event.title}
              <span
                className={`text-xs px-2 py-1 rounded bg-gray-700 text-gray-300 uppercase`}
              >
                {event.status}
              </span>
              {/* Event OS Badges */}
              <span className="text-xs px-2 py-1 rounded bg-purple-500/20 text-purple-300 uppercase border border-purple-500/30">
                {event.event_type}
              </span>
              {event.is_paid ? (
                <span className="text-xs px-2 py-1 rounded bg-green-500/20 text-green-300 uppercase border border-green-500/30">
                  {event.currency} {event.price}
                </span>
              ) : (
                <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-400 uppercase border border-white/10">
                  Free
                </span>
              )}
              {event.waitlist_enabled && (
                <span className="text-xs px-2 py-1 rounded bg-orange-500/20 text-orange-300 uppercase border border-orange-500/30">
                  Waitlist
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-400">
              ID: {event.id} • {new Date(event.start_time).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* SIDEBAR */}
          <aside className="lg:col-span-1 space-y-1">
            <div className="text-xs font-bold text-gray-500 uppercase px-4 mb-2 mt-4 first:mt-0">
              Manage
            </div>
            <NavLink to="overview" className={navLinkClass}>
              Overview
            </NavLink>
            <NavLink to="registrations" className={navLinkClass}>
              Registrations
            </NavLink>
            <NavLink to="team" className={navLinkClass}>
              Team
            </NavLink>

            <div className="text-xs font-bold text-gray-500 uppercase px-4 mb-2 mt-6">
              Engagement
            </div>
            <NavLink to="announcements" className={navLinkClass}>
              Announcements
            </NavLink>
            <NavLink to="feedback" className={navLinkClass}>
              Feedback
            </NavLink>

            <div className="text-xs font-bold text-gray-500 uppercase px-4 mb-2 mt-6">
              Operations
            </div>
            <NavLink to="scan" className={navLinkClass}>
              Scan Attendance
            </NavLink>
            <NavLink to="certificates" className={navLinkClass}>
              Certificates
            </NavLink>
            <NavLink to="analytics" className={navLinkClass}>
              Analytics
            </NavLink>
          </aside>

          {/* CONTENT */}
          <main className="lg:col-span-3">
            <div className="bg-transparent min-h-125">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </EventProvider>
  );
}
