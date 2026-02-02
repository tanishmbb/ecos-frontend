// src/api/communities.api.ts

import { http } from "@services/http";
import type {
  CommunityMembership,
  PublicCommunityListItem,
  Community,
  CommunityApplication,
  CommunityToDo,
} from "@models/community";

export interface CreateCommunityPayload {
  name: string;
  slug: string;
  description?: string;
  primary_color?: string;
  logo?: File;
}

export async function fetchMyCommunities(): Promise<CommunityMembership[]> {
  const res = await http.get<CommunityMembership[]>(
    "/api/events/me/communities/"
  );
  return res.data;
}

export async function fetchPublicCommunities(): Promise<
  PublicCommunityListItem[]
> {
  const res = await http.get<PublicCommunityListItem[]>(
    "/api/events/communities/public/"
  );
  return res.data;
}

export async function joinCommunity(id: number): Promise<void> {
  await http.post(`/api/core/${id}/join/`);
}

export async function createCommunity(
  data: CreateCommunityPayload
): Promise<Community> {
  const res = await http.post<Community>("/api/events/communities/", data);
  return res.data;
}

/* ---------------- INVITE FLOW ---------------- */

/**
 * Verify an invite token and return community info
 */
export async function verifyInviteToken(
  token: string
): Promise<{ community_name: string }> {
  const res = await http.get<{ community_name: string }>(
    `/api/core/invites/${token}/verify/`
  );
  return res.data;
}

/**
 * Accept an invite token and join the community
 */
export async function acceptInviteToken(token: string): Promise<void> {
  await http.post(`/api/core/invites/${token}/accept/`);
}

/* ---------------- MANAGEMENT ---------------- */

export async function fetchCommunityDetails(id: number): Promise<Community> {
  const res = await http.get<Community>(`/api/core/communities/${id}/`);
  return res.data;
}

export async function updateCommunity(
  id: number,
  data: Partial<Community>
): Promise<Community> {
  const res = await http.patch<Community>(`/api/core/communities/${id}/`, data);
  return res.data;
}

export async function fetchCommunityMembers(
  id: number
): Promise<CommunityMembership[]> {
  const res = await http.get<CommunityMembership[]>(
    `/api/core/communities/${id}/members/`
  );
  return res.data;
}

/* ---------------- FORENNA GOVERNANCE ---------------- */

export interface MembershipApplicationPayload {
  intent: string;
  skills: string[]; // JSON list
}

export async function applyForMembership(
  communityId: number,
  data: MembershipApplicationPayload
): Promise<CommunityApplication> {
  const res = await http.post(
    `/api/core/communities/${communityId}/join-request/`,
    data
  );
  return res.data;
}

export async function fetchMembershipApplications(
  communityId: number
): Promise<CommunityApplication[]> {
  const res = await http.get(
    `/api/core/communities/${communityId}/member-requests/`
  );
  return res.data;
}

export async function reviewMembershipApplication(
  communityId: number,
  appId: number,
  action: "approve" | "reject"
): Promise<CommunityApplication> {
  const res = await http.post(
    `/api/core/communities/${communityId}/member-requests/${appId}/review/`,
    { action }
  );
  return res.data;
}

export interface ToDoPayload {
  title: string;
  description?: string;
  priority: "low" | "medium" | "high";
  status: "planned" | "active" | "completed" | "archived";
}

export async function fetchCommunityToDos(
  communityId: number
): Promise<CommunityToDo[]> {
  const res = await http.get(`/api/core/communities/${communityId}/todos/`);
  return res.data;
}

export async function createCommunityToDo(
  communityId: number,
  data: ToDoPayload
): Promise<CommunityToDo> {
  const res = await http.post(
    `/api/core/communities/${communityId}/todos/`,
    data
  );
  return res.data;
}
