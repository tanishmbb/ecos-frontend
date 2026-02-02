// src/types/community.ts
export interface Community {
  id: number;
  name: string;
  slug: string;
  description: string;
  logo_url: string | null;
  primary_color: string;
  member_count?: number;
}

export interface CommunityMembership {
  id: number;
  community: number;
  community_name: string;
  community_slug?: string;
  user: number;
  username: string;
  role: "owner" | "admin" | "organizer" | "member" | "participant";
  is_active: boolean;
  is_default: boolean;
  joined_at: string;
  stats?: {
    total_xp: number;
    current_level: number;
    events_attended: number;
    events_hosted: number;
  };
}

export interface PublicCommunityListItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  logo_url: string | null;
  member_count: number;
}

export interface CommunityApplication {
  id: number;
  user_id: number;
  username: string;
  avatar_url?: string;
  intent: string;
  skills: string[];
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface CommunityToDo {
  id: number;
  title: string;
  description?: string;
  priority: "low" | "medium" | "high";
  status: "planned" | "active" | "completed" | "archived";
  assigned_to?: number;
  created_at: string;
}
