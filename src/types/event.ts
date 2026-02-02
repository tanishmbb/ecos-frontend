// src/types/event.ts
export interface EventSummary {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  venue: string | null;
  registration_id?: number;
  attendance?: {
    checked_in: boolean;
    checked_out: boolean;
    qr_code?: string;
  };
  certificate?: EventCertificate | null;
  feedback?: EventFeedback | null;
  can_give_feedback?: boolean;
}

export interface EventCertificate {
  issued_at: string;
  pdf: string | null;
  cert_token: string | null;
}

export interface EventFeedback {
  rating: number;
  comment: string;
  is_anonymous: boolean;
  created_at: string;
}

export interface PublicEvent {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  venue: string | null;
  is_public: boolean;
  community: number;
  community_name: string;
  community_slug?: string;
  is_registered?: boolean;
  banner?: string;
  location?: string;
  attendees_count?: number;
  event_type?: "workshop" | "seminar" | "fest" | "other";
  is_paid?: boolean;
  price?: string | number;
  currency?: string;
  waitlist_enabled?: boolean;
}
