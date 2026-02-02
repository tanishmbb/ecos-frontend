export const API_BASE = "/api"

/* AUTH */
export const AUTH_ENDPOINTS = {
  signup: `${API_BASE}/auth/signup/`,
  login: `${API_BASE}/auth/login/`,
  me: `${API_BASE}/auth/me/`,
  jwtLogin: `${API_BASE}/auth/jwt/login/`,
  jwtRefresh: `${API_BASE}/auth/jwt/refresh/`,
  jwtVerify: `${API_BASE}/auth/jwt/verify/`,
}

/* USERS */
export const USER_ENDPOINTS = {
  me: `${API_BASE}/users/me/`,
  update: `${API_BASE}/users/update/`,
  dashboard: `${API_BASE}/users/dashboard/`,
}

/* COMMUNITIES (EVENTS APP + CORE APP) */
export const COMMUNITY_ENDPOINTS = {
  publicList: `${API_BASE}/events/communities/public/`,
  publicBySlug: (slug: string) =>
    `${API_BASE}/events/public/${slug}/`,
  myCommunities: `${API_BASE}/events/me/communities/`,
  setActive: (communityId: number) =>
    `${API_BASE}/events/me/communities/${communityId}/set_active/`,
  join: (communityId: number) =>
    `${API_BASE}/core/${communityId}/join/`,
  joinByToken: (token: string) =>
    `${API_BASE}/core/communities/join/${token}/`,
}

/* EVENTS */
export const EVENT_ENDPOINTS = {
  list: `${API_BASE}/events/`,
  detail: (id: number) => `${API_BASE}/events/events/${id}/`,
  publicDetail: (id: number) =>
    `${API_BASE}/events/public/event/${id}/`,
  register: (eventId: number) =>
    `${API_BASE}/events/events/${eventId}/register/`,
  registrationStatus: (eventId: number) =>
    `${API_BASE}/events/events/${eventId}/registration/`,
  qrImage: (regId: number) =>
    `${API_BASE}/events/registrations/${regId}/qr_image/`,
}

/* UX */
export const UX_ENDPOINTS = {
  dashboardSummary: `${API_BASE}/ux/me/dashboard/summary/`,
  dashboardEvents: `${API_BASE}/ux/me/dashboard/events/`,
  dashboardCommunities: `${API_BASE}/ux/me/dashboard/communities/`,
  dashboardNotifications: `${API_BASE}/ux/me/dashboard/notifications/`,
  upcomingEvents: `${API_BASE}/ux/events/upcoming/`,
  trendingEvents: `${API_BASE}/ux/events/trending/`,
  recommendedEvents: `${API_BASE}/ux/events/recommended/`,
  organizerEventsSummary: `${API_BASE}/ux/organizer/events/summary/`,
  organizerEventStats: (eventId: number) =>
    `${API_BASE}/ux/organizer/events/${eventId}/stats/`,
}
