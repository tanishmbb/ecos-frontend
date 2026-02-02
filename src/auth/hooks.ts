// src/auth/hooks.ts
// Authentication hooks with Supabase integration

import { useCallback, useEffect } from "react";
import { useAuthStore } from "./store";
import { supabase } from "@lib/supabase";
import { http } from "@services/http";
import type { User } from "@models/user";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  username?: string;
}

export function useAuth() {
  const {
    user,
    session,
    isAuthenticated,
    isLoading,
    setUser,
    setSession,
    setLoading,
    reset,
  } = useAuthStore();

  // Initialize auth state listener on mount
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchUserProfile();
      } else {
        setLoading(false);
      }
    });

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session) {
        await fetchUserProfile();
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch user profile from Django backend
  const fetchUserProfile = useCallback(async () => {
    try {
      const res = await http.get<User>("/api/users/me/");
      setUser(res.data);
    } catch {
      // User might not exist in Django yet - create a minimal user object
      // The Supabase session is still valid
      const supabaseUser = (await supabase.auth.getUser()).data.user;
      if (supabaseUser) {
        // Create a minimal User object that satisfies the interface
        setUser({
          id: 0, // Placeholder - will be set by backend
          email: supabaseUser.email || "",
          username:
            supabaseUser.user_metadata?.username ||
            supabaseUser.email?.split("@")[0] ||
            "",
          phone: null,
          bio: null,
          profile_picture: null,
          verified: supabaseUser.email_confirmed_at !== null,
          is_onboarded: false,
          points: 0,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [setUser, setLoading]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      setLoading(true);
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: payload.email,
          password: payload.password,
        });

        if (error) throw error;

        setSession(data.session);
        await fetchUserProfile();
      } catch (error) {
        reset();
        throw error;
      }
    },
    [setLoading, setSession, fetchUserProfile, reset],
  );

  const signup = useCallback(
    async (payload: SignupPayload) => {
      setLoading(true);
      try {
        const { data, error } = await supabase.auth.signUp({
          email: payload.email,
          password: payload.password,
          options: {
            data: {
              username: payload.username,
            },
          },
        });

        if (error) throw error;

        // If email confirmation is required, session will be null
        if (data.session) {
          setSession(data.session);
          await fetchUserProfile();
        }

        return data;
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setSession, fetchUserProfile],
  );

  const googleLogin = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/ecos`,
      },
    });
    if (error) throw error;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    reset();
  }, [reset]);

  return {
    user,
    session,
    isAuthenticated,
    isLoading,
    login,
    googleLogin,
    signup,
    logout,
    setUser,
  };
}
