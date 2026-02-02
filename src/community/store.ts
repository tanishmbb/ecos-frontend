// src/community/store.ts

import { create } from "zustand"
import type { CommunityMembership } from "@models/community"

interface CommunityState {
  memberships: CommunityMembership[]
  activeMembership: CommunityMembership | null
  isLoading: boolean
  error: string | null
}

interface CommunityActions {
  setMemberships: (data: CommunityMembership[]) => void
  setActiveMembership: (m: CommunityMembership | null) => void
  setLoading: (v: boolean) => void
  setError: (v: string | null) => void
  reset: () => void
}

export const useCommunityStore =
  create<CommunityState & CommunityActions>((set) => ({
    memberships: [],
    activeMembership: null,
    isLoading: false,
    error: null,

    setMemberships: (memberships) => set({ memberships }),
    setActiveMembership: (activeMembership) =>
      set({ activeMembership }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),

    reset: () =>
      set({
        memberships: [],
        activeMembership: null,
        isLoading: false,
        error: null,
      }),
  }))
