// src/auth/api.ts

import { http } from "@services/http";
import type { User } from "@models/user";

/* ---------------- TYPES ---------------- */

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  username?: string;
  // role is removed as we default to standard user
}

export interface LoginResponse {
  access: string;
  refresh: string;
}

/* ---------------- AUTH APIS ---------------- */

/**
 * Email-based JWT login (custom backend endpoint)
 * POST /api/auth/login/
 */
export async function loginApi(payload: LoginPayload): Promise<LoginResponse> {
  const res = await http.post<LoginResponse>("/api/auth/login/", payload);
  return res.data;
}

/**
 * Google Login
 * POST /api/users/google/
 */
export async function googleLoginApi(idToken: string): Promise<LoginResponse> {
  const res = await http.post<LoginResponse>("/api/users/google/", {
    id_token: idToken,
  });
  return res.data;
}

/**
 * Signup new user
 * POST /api/auth/signup/
 */

export async function signupApi(payload: SignupPayload): Promise<void> {
  const username =
    payload.username ||
    payload.email.split("@")[0] + "_" + Math.floor(Math.random() * 1000);

  // Explicitly sending role (defaulting to student if not provided, though UI should provide it)
  await http.post("/api/auth/signup/", {
    email: payload.email,
    password: payload.password,
    username,
    // Backend defaults to student/user. No need to send role.
  });
}

/**
 * Get current authenticated user
 * GET /api/users/me/
 */
export async function getMeApi(): Promise<User> {
  const res = await http.get<User>("/api/users/me/");
  return res.data;
}

export async function updateUserApi(data: Partial<User>): Promise<void> {
  await http.put("/api/users/update/", data);
}
