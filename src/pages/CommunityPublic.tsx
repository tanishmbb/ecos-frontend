import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { fetchPublicCommunities } from "@api/communities.api";
import { fetchPublicCommunityEvents } from "@api/events.api";

import CommunityEventsList from "@components/communities/CommunityEventsList";
import { MembershipApplicationModal } from "@components/community/MembershipApplicationModal";

import { useCommunity } from "@community/hooks";
import { useAuth } from "@auth/hooks";

import type { PublicCommunityListItem } from "@models/community";

/* ---------------- TYPES ---------------- */

interface PublicCommunityEvent {
  id: number;
  title: string;
  start_time: string;
  end_time: string;
  venue?: string | null;
  banner?: string | null;
}

/* ---------------- PAGE ---------------- */

export default function CommunityPublicPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { join, memberships } = useCommunity();

  const params = useParams<{ slug?: string }>();

  const [community, setCommunity] = useState<PublicCommunityListItem | null>(
    null
  );

  const [events, setEvents] = useState<PublicCommunityEvent[]>([]);
  const [eventsCount, setEventsCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isApplyModalOpen, setApplyModalOpen] = useState(false);

  /* ---------------- DATA LOAD ---------------- */

  useEffect(() => {
    if (!params.slug) {
      setError("Community not found");
      setLoading(false);
      return;
    }

    // ✅ SINGLE, GUARANTEED ASSERTION
    const slug = params.slug!;

    let cancelled = false;

    async function load() {
      try {
        const communities = await fetchPublicCommunities();
        if (cancelled) return;

        const found = communities.find((c) => c.slug === slug);
        if (!found) {
          setError("Community not found");
          return;
        }

        setCommunity(found);

        const eventsRes = await fetchPublicCommunityEvents(slug);
        if (cancelled) return;

        setEvents(eventsRes.events);
        setEventsCount(eventsRes.count);
      } catch {
        if (!cancelled) setError("Community not found");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [params.slug]);

  /* ---------------- DERIVED ---------------- */

  const myMembership = useMemo(() => {
    if (!community) return null;
    return memberships.find((m) => m.community === community.id);
  }, [community, memberships]);

  const hasAnyRole = !!myMembership;
  const isParticipant = (myMembership?.role as string) === "participant";
  // isTrueMember unused, removed.

  /* ---------------- ACTIONS ---------------- */

  const handleJoin = async () => {
    if (!community || !params.slug) return;

    const slug = params.slug!;

    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/cos/${slug}` } });
      return;
    }

    setJoining(true);
    try {
      // Backend defaults to Participant
      await join(community.id);
      // Wait for refresh? useCommunity join does refresh.
    } catch {
      setError("Unable to join community");
    } finally {
      setJoining(false);
    }
  };

  /* ---------------- STATES ---------------- */

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-purple-400">
        Loading community…
      </div>
    );
  }

  if (error || !community) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-gray-400">
        {error ?? "Community not found"}
      </div>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      <div className="relative h-72 w-full bg-gradient-to-b from-purple-900/30 to-black" />

      <MembershipApplicationModal
        isOpen={isApplyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        communityId={community.id}
      />

      <div className="max-w-6xl mx-auto px-6 -mt-28 relative">
        <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-xl">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="h-32 w-32 rounded-2xl bg-purple-600 flex items-center justify-center text-4xl font-bold overflow-hidden shrink-0">
              {community.logo_url ? (
                <img
                  src={community.logo_url}
                  alt={community.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                community.name.charAt(0)
              )}
            </div>

            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2">{community.name}</h1>
              <p className="text-gray-400 whitespace-pre-wrap">
                {community.description}
              </p>
            </div>

            <div className="mt-4 md:mt-0 flex flex-col gap-2">
              {hasAnyRole ? (
                <>
                  <button
                    onClick={() => navigate("/app/dashboard")}
                    className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition"
                  >
                    Go to Dashboard
                  </button>

                  {isParticipant && (
                    <button
                      onClick={() => setApplyModalOpen(true)}
                      className="px-6 py-2 rounded-xl border border-purple-500 text-purple-400 text-sm font-medium hover:bg-purple-900/20 transition"
                    >
                      Apply for Membership
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={handleJoin}
                  disabled={joining}
                  className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold disabled:opacity-50 transition"
                >
                  {joining ? "Joining…" : "Join Community"}
                </button>
              )}
            </div>
          </div>

          <div className="mt-14">
            <CommunityEventsList events={events} count={eventsCount} />
          </div>
        </div>
      </div>
    </div>
  );
}
