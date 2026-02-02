// src/api/organizer.api.ts

import { http } from "@services/http";

import type {
  OrganizerSummary,
  OrganizerEvent,
  OrganizerEventStats,
  OrganizerRegistration,
  OrganizerAnnouncement,
  OrganizerCertificate,
  OrganizerTeamMember,
  CreateAnnouncementPayload,
  AddTeamMemberPayload,
  UpdateTeamMemberPayload,
  OrganizerFeedback,
} from "@models/organizer";

/* ---------------------------------------------------------
   Organizer dashboard
   --------------------------------------------------------- */

export async function getOrganizerSummary(
  communityId: number,
): Promise<OrganizerSummary> {
  const res = await http.get<OrganizerSummary>(
    "/api/ux/organizer/events/summary/",
    {
      params: { community_id: communityId },
    },
  );
  return res.data;
}

/* ---------------------------------------------------------
   Organizer events
   --------------------------------------------------------- */

export async function getOrganizerEvents(
  communityId: number,
): Promise<OrganizerEvent[]> {
  const res = await http.get<OrganizerEvent[] | { results: OrganizerEvent[] }>(
    "/api/events/",
    {
      params: {
        mine: true,
        community_id: communityId,
      },
    },
  );
  // Handle both array and paginated response formats
  if (Array.isArray(res.data)) {
    return res.data;
  }
  return res.data.results ?? [];
}

export async function getOrganizerEventDetail(
  eventId: number,
): Promise<OrganizerEvent> {
  const res = await http.get<OrganizerEvent>(`/api/events/${eventId}/`);
  return res.data;
}

// Internal type for the analytics endpoint response

export async function getOrganizerEventStats(
  eventId: number,
): Promise<OrganizerEventStats> {
  const res = await http.get<{
    meta: { success: boolean };
    data: {
      event_id: number;
      stats: OrganizerEventStats;
    };
  }>(`/api/ux/organizer/events/${eventId}/stats/`);

  return res.data.data.stats;
}

/* ---------------------------------------------------------
   Registrations
   --------------------------------------------------------- */

export async function getOrganizerRegistrations(
  eventId: number,
): Promise<OrganizerRegistration[]> {
  // Request high limit to simulate "all" for now until UI implements pagination controls
  const res = await http.get<
    OrganizerRegistration[] | { results: OrganizerRegistration[] }
  >(`/api/events/${eventId}/registrations/?limit=1000`);

  if (Array.isArray(res.data)) {
    return res.data;
  }
  return res.data.results ?? [];
}

export async function updateOrganizerRegistrationStatus(
  regId: number,
  status: "approved" | "rejected" | "waitlisted",
): Promise<OrganizerRegistration> {
  const res = await http.patch<OrganizerRegistration>(
    `/api/events/registrations/${regId}/`,
    { status },
  );
  return res.data;
}

/* ---------------------------------------------------------
   Announcements
   --------------------------------------------------------- */

export async function getOrganizerAnnouncements(
  eventId: number,
): Promise<OrganizerAnnouncement[]> {
  const res = await http.get<
    OrganizerAnnouncement[] | { results: OrganizerAnnouncement[] }
  >(`/api/events/${eventId}/announcements/`);
  // Handle both array and paginated response formats
  if (Array.isArray(res.data)) {
    return res.data;
  }
  return res.data.results ?? [];
}

export async function createOrganizerAnnouncement(
  eventId: number,
  payload: CreateAnnouncementPayload,
): Promise<OrganizerAnnouncement> {
  const res = await http.post<OrganizerAnnouncement>(
    `/api/events/${eventId}/announcements/`,
    payload,
  );
  return res.data;
}

/* ---------------------------------------------------------
   Certificates
   --------------------------------------------------------- */

export async function issueOrganizerCertificate(
  eventId: number,
  userId: number,
): Promise<OrganizerCertificate> {
  const res = await http.post<OrganizerCertificate>(
    `/api/events/${eventId}/certificate/${userId}/`,
  );
  return res.data;
}

/* ---------------------------------------------------------
   Event team
   --------------------------------------------------------- */

export async function getOrganizerEventTeam(
  eventId: number,
): Promise<OrganizerTeamMember[]> {
  const res = await http.get<OrganizerTeamMember[]>(
    `/api/events/${eventId}/team/`,
  );
  return res.data;
}

export async function addOrganizerEventTeamMember(
  eventId: number,
  payload: AddTeamMemberPayload,
): Promise<OrganizerTeamMember> {
  const res = await http.post<OrganizerTeamMember>(
    `/api/events/${eventId}/team/`,
    payload,
  );
  return res.data;
}

export async function updateOrganizerEventTeamMember(
  eventId: number,
  memberId: number,
  payload: UpdateTeamMemberPayload,
): Promise<OrganizerTeamMember> {
  const res = await http.patch<OrganizerTeamMember>(
    `/api/events/${eventId}/team/${memberId}/`,
    payload,
  );
  return res.data;
}

export async function removeOrganizerEventTeamMember(
  eventId: number,
  memberId: number,
): Promise<void> {
  await http.delete(`/api/events/${eventId}/team/${memberId}/`);
}

/* ---------------------------------------------------------
   Feedback
   --------------------------------------------------------- */

export async function getOrganizerFeedback(
  eventId: number,
): Promise<OrganizerFeedback[]> {
  const res = await http.get<
    OrganizerFeedback[] | { results: OrganizerFeedback[] }
  >(`/api/events/${eventId}/feedback/`);
  // Handle both array and paginated response formats
  if (Array.isArray(res.data)) {
    return res.data;
  }
  return res.data.results ?? [];
}
