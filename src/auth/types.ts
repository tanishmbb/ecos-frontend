// src/auth/types.ts

import type { User } from "@models/user";
export type { User };

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface LoginResponse {
  access: string
  refresh: string
}
