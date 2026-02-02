// src/api/events.api.ts

import { http } from "@services/http";
import type { PublicEvent } from "@models/event";

/* =========================
   PUBLIC EVENTS
========================= */

export async function fetchPublicEvent(id: number): Promise<PublicEvent> {
  const res = await http.get<PublicEvent>(`/api/events/public/event/${id}/`);
  return res.data;
}

export interface PublicEventCard {
  id: number;
  title: string;
  start_time: string;
  end_time: string;
  community_id: number;
  is_public: boolean;
  registrations_count: number;
}

interface PublicEventsListResponse {
  meta: { success: boolean };
  data: {
    events: PublicEventCard[];
    count: number;
  };
}

export async function fetchUpcomingPublicEvents(): Promise<PublicEventCard[]> {
  const res = await http.get<PublicEventsListResponse>(
    "/api/ux/events/upcoming/",
  );
  return res.data.data.events;
}
export async function fetchPublicCommunityEvents(
  slug: string,
): Promise<{ events: PublicEventCard[]; count: number }> {
  const res = await http.get<{
    events: PublicEventCard[];
    count: number;
  }>(`/api/events/public/${slug}/`);

  return res.data;
}

export async function registerForEvent(
  eventId: number,
  guestsCount?: number,
): Promise<{ registered: boolean; registration_id: number }> {
  const res = await http.post<{ registered: boolean; registration_id: number }>(
    `/api/events/${eventId}/register/`,
    { guests_count: guestsCount },
  );
  return res.data;
}

/* =========================
   ORGANIZER — CREATE EVENT
========================= */

export interface CreateEventPayload {
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  community_id: number;
  // New Fields
  event_type?: "workshop" | "seminar" | "fest" | "other";
  capacity?: number;
  is_paid?: boolean;
  price?: string | number;
  waitlist_enabled?: boolean;
  location_lat?: number;
  location_lng?: number;
}

export interface CreateEventResponse {
  id: number;
  status: "draft" | "pending" | "approved" | "rejected";
}

export async function createEventApi(
  payload: CreateEventPayload,
): Promise<CreateEventResponse> {
  const res = await http.post<CreateEventResponse>("/api/events/", payload);
  return res.data;
}

/* =========================
   ORGANIZER — SCAN ATTENDANCE
========================= */

export interface ScanAttendanceResponse {
  action: "check_in" | "already_completed";
  message: string;
  scanned_by?: string | null;
  scanner_ip?: string;
  // Enriched attendee data
  attendee_name: string;
  attendee_email: string;
  attendee_username: string;
  registration_id: number;
  registration_time: string | null;
  guests_count: number;
  total_headcount: number;
  check_in_time: string | null;
  check_out_time: string | null;
  certificate_eligible: boolean;
  certificate_issued: boolean;
  payment_status: string;
}

export async function scanAttendanceApi(
  qrCode: string,
): Promise<ScanAttendanceResponse> {
  const res = await http.post<ScanAttendanceResponse>(
    `/api/events/scan/${qrCode}/`,
  );
  return res.data;
}

/* =========================
   LIVE ATTENDANCE
========================= */

export interface LiveAttendee {
  id: number;
  name: string;
  email: string;
  username: string;
  guests_count: number;
  total_headcount: number;
  status: "registered" | "checked_in";
  check_in_time: string | null;
  check_out_time: string | null;
  registered_at: string | null;
  certificate_issued: boolean;
  payment_status: string;
}

export interface LiveAttendanceResponse {
  event: {
    id: number;
    title: string;
    community_name: string | null;
    community_id: number | null;
    venue: string;
    capacity: number | null;
    start_time: string | null;
    end_time: string | null;
  };
  counters: {
    total_registered: number;
    total_guests: number;
    total_headcount: number;
    checked_in: number;

    no_shows: number;
  };
  attendees: LiveAttendee[];
}

export async function getLiveAttendance(
  eventId: number,
): Promise<LiveAttendanceResponse> {
  const res = await http.get<LiveAttendanceResponse>(
    `/api/events/${eventId}/attendance/live/`,
  );
  return res.data;
}

/* =========================
   VOLUNTEERING
========================= */

export interface VolunteerPayload {
  role: string;
  notes?: string;
}

export async function volunteerForEvent(
  eventId: number,
  data: VolunteerPayload,
): Promise<unknown> {
  const res = await http.post(`/api/events/${eventId}/volunteer/`, data);
  return res.data;
}
