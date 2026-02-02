// src/api/dashboard.api.ts

import { http } from "@services/http"
import type { EventSummary } from "@models/event"
import type { Certificate } from "@models/certificate"

/* ---------------- EVENTS ---------------- */

export async function fetchUpcomingEvents(): Promise<EventSummary[]> {
  const res = await http.get<EventSummary[]>(
    "/api/events/me/upcoming/"
  )
  return res.data
}

export async function fetchPastEvents(): Promise<EventSummary[]> {
  const res = await http.get<EventSummary[]>(
    "/api/events/me/past/"
  )
  return res.data
}

/* ---------------- CERTIFICATES (TEMP PLACEHOLDER) ---------------- */
/* (we will wire certificates properly in Step 2) */

export async function fetchMyCertificates(): Promise<Certificate[]> {
  const res = await http.get<Certificate[]>(
    "/api/events/me/certificates/"
  )
  return res.data
}
