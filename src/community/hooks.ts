// src/community/hooks.ts

import { useCallback } from "react";

import { useCommunityStore } from "./store";
import { fetchMyCommunities, joinCommunity } from "@api/communities.api";
import type { CommunityMembership } from "@models/community";

export function useCommunity() {
  const {
    memberships,
    activeMembership,
    isLoading,
    error,
    setMemberships,
    setActiveMembership,
    setLoading,
    setError,
  } = useCommunityStore();

  // 🔹 Load all memberships
  const loadMyCommunities = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchMyCommunities();
      setMemberships(data);

      // Only set active membership if none exists
      if (!activeMembership && data.length > 0) {
        setActiveMembership(data[0]);
      }
    } catch {
      setError("Failed to load communities");
    } finally {
      setLoading(false);
    }
  }, [
    activeMembership,
    setMemberships,
    setActiveMembership,
    setLoading,
    setError,
  ]);

  // 🔹 Alias for AppShell (semantic clarity)
  const loadCommunities = loadMyCommunities;

  // 🔹 Switch active community
  const switchCommunity = useCallback(
    (membership: CommunityMembership) => {
      setActiveMembership(membership);
    },
    [setActiveMembership]
  );

  // 🔹 Join community + refresh
  const join = useCallback(
    async (communityId: number) => {
      await joinCommunity(communityId);
      await loadMyCommunities();
    },
    [loadMyCommunities]
  );

  // 🔹 Role Helpers
  const role = activeMembership?.role;
  const isOrganizer = ["owner", "admin", "organizer"].includes(role || "");
  const isMember = ["owner", "admin", "organizer", "member"].includes(
    role || ""
  );
  const isParticipant = role === "participant";

  return {
    memberships,
    activeMembership,
    isLoading,
    error,
    join,
    loadMyCommunities,
    loadCommunities,
    switchCommunity,

    // Role Helpers
    isOrganizer,
    isMember,
    isParticipant,
  };
}
