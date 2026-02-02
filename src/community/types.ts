//src/community/types.ts
export interface Community {
  id: number;
  name: string;
  slug: string;
  description: string;
  logo_url: string | null;
  primary_color: string;
  is_active: boolean;
  created_at: string;
}
export interface PublicCommunityPageResponse {
  community: Community;
  events: EventSummary[];
  count: number;
}

export interface CommunityMembership {
  id: number;
  community: number;
  community_name: string;
  user: number;
  username: string;
  role: "owner" | "admin" | "organizer" | "member" | "participant";
  is_active: boolean;
  is_default: boolean;
  joined_at: string;
}

export interface PublicCommunityListItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  logo_url: string | null;
  member_count: number;
}

export interface EventSummary {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  venue: string | null;
}

export interface PublicCommunityPage {
  community: Community;
  events: EventSummary[];
}
