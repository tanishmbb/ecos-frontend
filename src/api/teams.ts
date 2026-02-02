// src/api/teams.ts - Team Formation API Client

import { http } from "@services/http";

export interface TeamMember {
  id: number;
  user_id: number;
  username: string;
  joined_at: string;
  role: "leader" | "member";
}

export interface EventTeam {
  id: number;
  event: number;
  name: string;
  description?: string;
  creator: number;
  creator_name: string;
  invite_token: string;
  invite_url: string;
  max_size: number;
  current_size: number;
  is_full: boolean;
  is_locked: boolean;
  skills_needed: string[];
  members: TeamMember[];
  created_at: string;
}

export interface CreateTeamPayload {
  event: number;
  name: string;
  description?: string;
  max_size?: number;
  skills_needed?: string[];
}

export async function fetchEventTeams(eventId: number): Promise<EventTeam[]> {
  const { data } = await http.get("/api/events/teams/", {
    params: { event: eventId },
  });
  return data;
}

export async function createTeam(
  payload: CreateTeamPayload
): Promise<EventTeam> {
  const { data } = await http.post("/api/events/teams/", payload);
  return data;
}

export async function joinTeam(inviteToken: string): Promise<TeamMember> {
  const { data } = await http.post("/api/events/teams/join/", {
    invite_token: inviteToken,
  });
  return data;
}

export async function lockTeam(teamId: number): Promise<{ status: string }> {
  const { data } = await http.post(`/api/events/teams/${teamId}/lock/`);
  return data;
}

export async function leaveTeam(teamId: number): Promise<void> {
  await http.delete(`/api/events/teams/${teamId}/leave/`);
}
