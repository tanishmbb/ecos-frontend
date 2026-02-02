import { useEffect, useState } from "react";
import { fetchUpcomingEvents, fetchPastEvents } from "@api/dashboard.api";
import type { EventSummary } from "@models/event";
import { useNavigate, type NavigateFunction } from "react-router-dom";

export default function MyRegistrationsPage() {
  const navigate = useNavigate();

  const [upcoming, setUpcoming] = useState<EventSummary[]>([]);
  const [past, setPast] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [up, pst] = await Promise.all([
          fetchUpcomingEvents(),
          fetchPastEvents(),
        ]);
        setUpcoming(up);
        setPast(pst);
      } catch (err) {
        console.error("Failed to load events", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading)
    return <div className="p-8 text-gray-400">Loading registrations...</div>;

  return (
    <div className="max-w-5xl mx-auto py-8 px-6 pb-24">
      <h1 className="text-3xl font-bold text-theme-primary mb-8">My Events</h1>

      <div className="space-y-12">
        {/* UPCOMING */}
        <section>
          <h2 className="text-xl font-bold text-purple-400 mb-4 border-b border-white/10 pb-2">
            Upcoming Events
          </h2>
          {upcoming.length === 0 ? (
            <div className="text-gray-500 italic">
              You have no upcoming events.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcoming.map((event) => (
                <EventCard key={event.id} event={event} navigate={navigate} />
              ))}
            </div>
          )}
        </section>

        {/* PAST */}
        <section>
          <h2 className="text-xl font-bold text-theme-muted mb-4 border-b border-theme-primary pb-2">
            Past Events
          </h2>
          {past.length === 0 ? (
            <div className="text-gray-500 italic">No past events.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-70 hover:opacity-100 transition">
              {past.map((event) => (
                <EventCard key={event.id} event={event} navigate={navigate} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import TicketModal from "@components/events/TicketModal";

function EventCard({
  event,
  navigate,
}: {
  event: EventSummary;
  navigate: NavigateFunction;
}) {
  const [showQr, setShowQr] = useState(false);

  return (
    <>
      <Card className="hover:bg-theme-card-hover transition group flex flex-col h-full p-0 overflow-hidden card-theme">
        <div className="p-6 flex flex-col h-full">
          <div
            onClick={() => navigate(`/events/${event.id}`)}
            className="cursor-pointer flex-1"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-bold text-theme-primary group-hover:text-purple-400 transition">
                {event.title}
              </h3>
              <span className="text-xs bg-theme-secondary px-2 py-1 rounded text-theme-secondary">
                {new Date(event.start_time).toLocaleDateString()}
              </span>
            </div>
            <p className="text-theme-muted text-sm line-clamp-2">
              {event.description}
            </p>
            {event.venue && (
              <div className="mt-4 text-xs text-gray-500 flex items-center gap-2">
                <span>📍 {event.venue}</span>
              </div>
            )}
          </div>

          {/* ACTIONS */}
          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
            <div className="text-sm text-gray-400">
              {event.attendance?.checked_in ? (
                <span className="text-green-400">✓ Checked In</span>
              ) : (
                <span className="text-gray-500">Not checked in</span>
              )}
            </div>

            {event.registration_id && event.attendance?.qr_code && (
              <Button
                size="sm"
                variant="ghost"
                className="bg-purple-500/20 text-purple-300 hover:bg-purple-500/30"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowQr(true);
                }}
              >
                Show Ticket
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* QR MODAL */}
      {showQr && event.registration_id && (
        <TicketModal
          registrationId={event.registration_id}
          eventTitle={event.title}
          onClose={() => setShowQr(false)}
        />
      )}
    </>
  );
}
