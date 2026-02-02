// src/types/auth.ts

export interface LoginPayload {
  email: string
  password: string
}

export interface SignupPayload {
  email: string
  password: string
  username: string
}

export interface LoginResponse {
  access: string
  refresh: string
}
