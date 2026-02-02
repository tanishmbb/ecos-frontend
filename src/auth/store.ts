// src/auth/store.ts
// Auth state management using Zustand with Supabase session support

import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import type { User } from "@models/user";

export interface AuthState {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setIsAuthenticated: (isAuth: boolean) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  user: null,
  session: null,
  isAuthenticated: false,
  isLoading: true, // always start in loading until restore resolves
};

export const useAuthStore = create<AuthStore>((set) => ({
  ...initialState,

  setUser: (user) => set({ user }),
  setSession: (session) =>
    set({
      session,
      isAuthenticated: !!session,
    }),
  setIsAuthenticated: (isAuth) => set({ isAuthenticated: isAuth }),
  setLoading: (loading) => set({ isLoading: loading }),

  // Reset must restore initial semantics, but isLoading should be FALSE (we know we are done)
  reset: () => set({ ...initialState, isLoading: false }),
}));
