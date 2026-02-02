// src/types/user.ts
export interface User {
  id: number;
  username: string;
  email: string;
  /** @deprecated Global roles are being replaced by Community Permissions */
  role?: "student" | "organizer" | "admin";
  phone: string | null;
  bio: string | null;
  profile_picture: string | null;
  verified: boolean;
  is_onboarded: boolean;
  points: number;
  interests?: string;
  date_joined?: string;

  // Forenna Fields
  intent?: string;
  skills?: string[];
  domains?: string[];
  availability?: string[];
  institution?: string;
  degree?: string;
}

export interface Accomplishment {
  id: number;
  verb: string;
  actor_name: string;
  community_name: string;
  metadata: Record<string, unknown>;
  timestamp: string;
}
