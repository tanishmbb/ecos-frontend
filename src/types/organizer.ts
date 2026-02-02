// src/types/organizer.ts

export type ISODateString = string;

export type EventStatus = "draft" | "pending" | "approved" | "rejected";

/* ---------- Organizer dashboard ---------- */

export interface OrganizerSummary {
  total_events: number;
  upcoming_events: number;
  past_events: number;
  total_registrations: number;
  average_rating: number | null;
  total_feedback: number;
}

/* ---------- Organizer events ---------- */
export type EventType = "workshop" | "seminar" | "fest" | "other";

export interface OrganizerEvent {
  id: number;
  organizer: number;
  organizer_name: string;
  title: string;
  description: string;
  start_time: ISODateString;
  end_time: ISODateString;
  capacity: number;
  venue: string | null;
  banner: string | null;
  is_public: boolean;

  // New Event OS Fields
  event_type: EventType;
  is_paid: boolean;
  price: string; // Decimal comes as string from API
  currency: string;
  waitlist_enabled: boolean;
  location_lat?: number;
  location_lng?: number;

  created_at: ISODateString;
  community: number | null;
  community_name: string | null;
  status: EventStatus;
}

/* ---------- Event analytics ---------- */

export interface OrganizerEventStats {
  total_registrations: number;
  checked_in: number;
  checked_out: number;
  attendance_rate: number;
}

/* ---------- Registrations ---------- */

export type RegistrationStatus =
  | "pending"
  | "approved"
  | "waitlisted"
  | "rejected"
  | "canceled"
  | "attended";
export type PaymentStatus = "pending" | "paid" | "refunded" | "skipped";

export interface OrganizerRegistration {
  id: number;
  user: number;
  username: string;
  registered_at: ISODateString;
  status: RegistrationStatus;
  approved: boolean; // Deprecated but kept for compatibility
  payment_status: PaymentStatus;
  payment_id?: string;
  guests_count: number;

  checked_in_at?: ISODateString;
  has_certificate?: boolean;
}

/* ---------- Announcements ---------- */

export interface OrganizerAnnouncement {
  id: number;
  title: string;
  body: string;
  is_important: boolean;
  created_at: ISODateString;
  posted_by: number | null;
  posted_by_username?: string;
}

export interface CreateAnnouncementPayload {
  title: string;
  body: string;
  is_important: boolean;
}

/* ---------- Certificates ---------- */

export interface OrganizerCertificate {
  id: number;
  user: string;
  event: OrganizerEvent;
  issued_at: ISODateString;
  pdf_url: string | null;
}

/* ---------- Event team ---------- */

export type EventTeamRole = "host" | "co_host" | "volunteer";

export interface OrganizerTeamMember {
  id: number;
  user: number;
  username?: string;
  role: EventTeamRole;
  is_active: boolean;
  added_at: ISODateString;
}

export interface AddTeamMemberPayload {
  user_id: number;
  role: EventTeamRole;
}

export interface UpdateTeamMemberPayload {
  role: EventTeamRole;
}

export interface OrganizerFeedback {
  id: number;
  event: number;
  event_title: string;
  user: number;
  username: string;
  rating: number;
  comment: string;
  created_at: ISODateString;
}
