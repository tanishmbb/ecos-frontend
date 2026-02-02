// src/api/notifications.api.ts

import { http } from "@services/http"
import type { Notification } from "@models/notification"

/**
 * Fetch current user's notifications
 * (supports unread filtering)
 */
export async function getMyNotifications(
  unread: boolean = false
): Promise<Notification[]> {
  const res = await http.get<Notification[]>(
    `/api/core/notifications/me/?unread=${unread}`
  )
  return res.data
}

/**
 * Mark all current user's notifications as read
 */
export async function markMyNotificationsRead(): Promise<void> {
  await http.post("/api/core/notifications/me/read/")
}
