import { http } from "@services/http";
import type { User, Accomplishment } from "@models/user";

export async function fetchUserAccomplishments(
  userId: number
): Promise<Accomplishment[]> {
  const res = await http.get<Accomplishment[]>(
    `/api/users/${userId}/accomplishments/`
  );
  return res.data;
}

export async function updateUserProfile(data: Partial<User>): Promise<User> {
  // Assuming there's a PATCH /api/users/profile/update-sync/ or similar to update 'me'
  // But strictly standard is PATCH /api/users/me/ or similar.
  // users/views.py has update_sync for profile fields.
  // Standard user fields use UserViewSet (ReadOnly? No, ReadOnlyModelViewSet).
  // Wait, UserViewSet is ReadOnly! I might need to enable update there or use update-sync.
  // ProfileViewSet.update_sync handles profile data.
  const res = await http.patch<{ profile_data: User }>(
    `/api/users/profile/update-sync/`,
    data
  );
  return res.data.profile_data;
}
