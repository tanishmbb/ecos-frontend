// src/pages/EventPublic.tsx

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Users, ShieldCheck, Ticket } from "lucide-react";
import { VolunteerModal } from "@components/community/VolunteerModal";
import { RSVPModal } from "@components/events/RSVPModal";

import { useAuth } from "@auth/hooks";
import { fetchPublicEvent, registerForEvent } from "@api/events.api";
import type { PublicEvent } from "@models/event";

export default function EventPublicPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [isVolunteerModalOpen, setVolunteerModalOpen] = useState(false);
  const [isRSVPModalOpen, setRSVPModalOpen] = useState(false);

  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    if (!id) {
      setError("Invalid event");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadEvent() {
      try {
        const data = await fetchPublicEvent(Number(id));
        if (!cancelled) setEvent(data);
      } catch {
        if (!cancelled) setError("Event not found");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadEvent();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleRegisterClick = () => {
    if (!event || !isAuthenticated) return;
    setRSVPModalOpen(true);
  };

  const handleConfirmRSVP = async (guestsCount: number) => {
    if (!event) return;
    setRegistering(true);
    try {
      await registerForEvent(event.id, guestsCount);
      // Optimistic update
      setEvent((prev) => (prev ? { ...prev, is_registered: true } : null));
    } catch (err) {
      console.error("Registration failed", err);
      // alert("Failed to register. Please try again.");
      throw err; // Let modal handle error or show it ourselves
    } finally {
      setRegistering(false);
      setRSVPModalOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-medium animate-pulse">
            Loading event details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-center px-4">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Event Not Found</h2>
          <p className="text-gray-400">
            {error ?? "This event may have been deleted or doesn't exist."}
          </p>
          <Link
            to="/cos"
            className="inline-block px-6 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------- RENDER ---------------- */

  return (
    <div className="pb-32">
      <VolunteerModal
        isOpen={isVolunteerModalOpen}
        onClose={() => setVolunteerModalOpen(false)}
        eventId={Number(id)}
      />
      {/* RSVP Modal */}
      {event && (
        <RSVPModal
          isOpen={isRSVPModalOpen}
          onClose={() => setRSVPModalOpen(false)}
          event={event}
          onConfirm={handleConfirmRSVP}
        />
      )}

      {/* 1. Hero Section stuck to top */}
      <div className="relative h-[60vh] lg:h-[70vh] w-full overflow-hidden">
        {/* Background Image / Gradient */}
        {event.banner ? (
          <div className="absolute inset-0">
            <img
              src={event.banner}
              alt=""
              className="w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-black to-blue-900/20" />
        )}

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 w-full p-6 sm:p-10 lg:p-16 max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold uppercase tracking-wider backdrop-blur-md flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3" />
              Verified Event
            </div>
            {/* Optional Tag */}
            <div className="px-3 py-1 rounded-full bg-white/10 text-gray-300 border border-white/10 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
              {event.community_name}
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight drop-shadow-xl max-w-4xl">
            {event.title}
          </h1>

          <div className="flex flex-wrap gap-6 sm:gap-10 text-gray-300 font-medium text-sm sm:text-base">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-5 h-5 text-purple-400" />
              <span>
                {new Date(event.start_time).toLocaleDateString(undefined, {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
            {event.venue && (
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-blue-400" />
                <span>{event.venue}</span>
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-green-400" />
              <span>{event.attendees_count || 0} Attending</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Content Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-24">
        {/* Left: Description & Details */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold text-white mb-6">
              About this Event
            </h2>
            <div className="prose prose-invert prose-lg max-w-none text-gray-400 leading-relaxed whitespace-pre-wrap">
              {event.description}
            </div>
          </section>

          {/* Schedule / Agenda Placeholder (could be real data later) */}
          <section className="p-6 rounded-3xl bg-white/5 border border-white/5">
            <h3 className="text-xl font-bold text-white mb-4">Event Details</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-2 h-2 mt-2.5 rounded-full bg-purple-500" />
                <div>
                  <p className="text-white font-medium">Starts</p>
                  <p className="text-gray-400 text-sm">
                    {new Date(event.start_time).toLocaleString()}
                  </p>
                </div>
              </div>
              {event.end_time && (
                <div className="flex items-start gap-4">
                  <div className="w-2 h-2 mt-2.5 rounded-full bg-gray-600" />
                  <div>
                    <p className="text-white font-medium">Ends</p>
                    <p className="text-gray-400 text-sm">
                      {new Date(event.end_time).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right: Sticky Sidebar (Desktop only, mobile gets bottom bar) */}
        <div className="hidden lg:block relative">
          <div className="sticky top-24 p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
            <div className="flex flex-col gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-400 mb-1">Organized by</p>
                <Link
                  to={`/cos/${event.community_slug}`}
                  className="text-xl font-bold text-white hover:text-purple-400 transition-colors"
                >
                  {event.community_name}
                </Link>
              </div>

              <div className="h-px bg-white/10 w-full" />

              {!isAuthenticated ? (
                <div className="space-y-4">
                  <p className="text-center text-gray-300 text-sm">
                    Sign in to reserve your spot.
                  </p>
                  <button
                    onClick={() =>
                      navigate("/login", {
                        state: { from: `/events/${event.id}` },
                      })
                    }
                    className="w-full py-4 rounded-2xl bg-white text-black font-bold hover:bg-gray-200 transition-all shadow-lg hover:shadow-white/20 hover:-translate-y-0.5"
                  >
                    Login to Register
                  </button>
                </div>
              ) : event.is_registered ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 font-bold text-center flex items-center justify-center gap-2">
                    <ShieldCheck className="w-5 h-5" />
                    You're going!
                  </div>
                  <button
                    onClick={() => navigate("/app/registrations")}
                    className="w-full py-4 rounded-2xl bg-white/10 text-white font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Ticket className="w-5 h-5" />
                    View Ticket
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleRegisterClick}
                  disabled={
                    registering ||
                    new Date(event.end_time || event.start_time) < new Date()
                  }
                  className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${
                    new Date(event.end_time || event.start_time) < new Date()
                      ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-500 hover:to-blue-500 shadow-purple-500/25 hover:-translate-y-0.5 active:scale-95"
                  }`}
                >
                  {new Date(event.end_time || event.start_time) < new Date() ? (
                    "Event Ended"
                  ) : registering ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Booking...
                    </span>
                  ) : (
                    "RSVP Now"
                  )}
                </button>
              )}

              {/* VOLUNTEER CTA */}
              {!event.is_registered && isAuthenticated && (
                <button
                  onClick={() => setVolunteerModalOpen(true)}
                  className="w-full py-3 mt-4 rounded-xl border border-white/20 text-gray-300 font-medium hover:bg-white/10 transition-all text-sm"
                >
                  Want to help? Volunteer
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Mobile Floating Bottom Bar */}
      <div className="fixed bottom-0 left-0 w-full p-4 bg-black/80 backdrop-blur-xl border-t border-white/10 lg:hidden z-40">
        <div className="flex items-center gap-4 max-w-lg mx-auto">
          {!isAuthenticated ? (
            <button
              onClick={() =>
                navigate("/login", { state: { from: `/events/${event.id}` } })
              }
              className="flex-1 py-3.5 rounded-xl bg-white text-black font-bold"
            >
              Login to Register
            </button>
          ) : event.is_registered ? (
            <button
              onClick={() => navigate("/app/registrations")}
              className="flex-1 py-3.5 rounded-xl bg-white/10 text-white font-bold border border-white/10"
            >
              View Ticket
            </button>
          ) : (
            <button
              onClick={handleRegisterClick}
              disabled={registering}
              className="flex-1 py-3.5 rounded-xl bg-purple-600 text-white font-bold shadow-lg shadow-purple-900/40"
            >
              {registering ? "Booking..." : "RSVP Now"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
