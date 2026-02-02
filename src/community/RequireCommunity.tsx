// src/community/RequireCommunity.tsx

import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useCommunity } from "./hooks";

export function RequireCommunity({ children }: { children: ReactNode }) {
  const { activeMembership, isLoading, memberships } = useCommunity();

  const safeMemberships = memberships ?? [];

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-black">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent mx-auto mb-2" />
          <p className="text-sm text-gray-400">Loading your space...</p>
        </div>
      </div>
    );
  }

  // Case 1: User has NO memberships at all.
  // We still render the children so pages can show their empty state UI.
  if (!activeMembership && safeMemberships.length === 0) {
    return <>{children}</>;
  }

  // Case 2: User has memberships, but none is active (edge-case fallback).
  if (!activeMembership && safeMemberships.length > 0) {
    return <Navigate to="/cos" replace />;
  }

  // Case 3: Everything is valid.
  return <>{children}</>;
}
