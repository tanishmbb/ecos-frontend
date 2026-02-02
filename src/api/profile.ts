// src/api/profile.ts - Profile Sync API Client

import { http } from "@services/http";

export interface UserProfile {
  institution?: string;
  graduation_year?: number;
  degree?: string;
  skills: string[];
  experience_level?: "beginner" | "intermediate" | "advanced" | "expert";
  github_url?: string;
  linkedin_url?: string;
  portfolio_url?: string;
  resume_url?: string;
  dietary_preferences?: string;
  tshirt_size?: "XS" | "S" | "M" | "L" | "XL" | "XXL";
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  allow_profile_autofill: boolean;
}

export interface ProfileSyncResponse {
  autofill_enabled: boolean;
  profile_data?: UserProfile;
  message?: string;
}

export async function getProfileSyncData(): Promise<ProfileSyncResponse> {
  const { data } = await http.get("/api/users/profile/sync-data/");
  return data;
}

export async function updateProfile(
  profileData: Partial<UserProfile>
): Promise<ProfileSyncResponse> {
  const { data } = await http.patch(
    "/api/users/profile/update-sync/",
    profileData
  );
  return data;
}

export async function toggleAutofill(
  enabled: boolean
): Promise<{ autofill_enabled: boolean; message: string }> {
  const { data } = await http.post("/api/users/profile/toggle-autofill/", {
    enabled,
  });
  return data;
}
