import { http } from "@services/http";

export interface Project {
  id: number;
  community: number;
  community_name: string;
  owner: number;
  owner_name: string;
  title: string;
  description: string;
  status: "active" | "completed" | "archived";
  created_at: string;
  updated_at: string;
}

export type CreateProjectPayload = {
  title: string;
  description: string;
  community: number;
};

export async function fetchProjects(
  communitySlug?: string
): Promise<Project[]> {
  const params = communitySlug ? { community_slug: communitySlug } : {};
  const { data } = await http.get("/api/ncos/projects/", { params });
  return data;
}

export async function createProject(
  payload: CreateProjectPayload
): Promise<Project> {
  const { data } = await http.post("/api/ncos/projects/", payload);
  return data;
}
