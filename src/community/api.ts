// src/api/auth.api.ts

import { http } from "@services/http"
import type { User } from "@models/user"

/* ---------------- TRANSPORT TYPES ---------------- */

export interface LoginResponse {
  access: string
  refresh: string
}

/* ---------------- PAYLOAD TYPES ---------------- */

export interface LoginPayload {
  email: string
  password: string
}

export interface SignupPayload {
  email: string
  password: string
  username?: string
}

/* ---------------- API FUNCTIONS ---------------- */

export async function loginApi(
  payload: LoginPayload
): Promise<LoginResponse> {
  const response = await http.post<LoginResponse>(
    "/api/auth/login/",
    payload
  )
  return response.data
}

export async function signupApi(
  payload: SignupPayload
): Promise<void> {
  const username =
    payload.username || payload.email.split("@")[0]

  await http.post("/api/auth/signup/", {
    email: payload.email,
    password: payload.password,
    username,
    role: "student", // backend default
  })
}

export async function getMeApi(): Promise<User> {
  const response = await http.get<User>("/api/users/me/")
  return response.data
}
