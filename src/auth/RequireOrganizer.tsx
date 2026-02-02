// // src/auth/RequireOrganizer.tsx
// import { Navigate } from "react-router-dom"
// import type { ReactNode } from "react"
// import { useAuth } from "@auth/hooks"

// export function RequireOrganizer({ children }: { children: ReactNode }) {
//   const { user, isAuthenticated, isLoading } = useAuth()

//   if (isLoading) {
//     return null
//   }

//   if (!isAuthenticated || !user) {
//     return <Navigate to="/login" replace />
//   }

//   // IMPORTANT:
//   // Organizer access is ROLE-based, NOT community-based.
//   // Community context is handled inside organizer pages.
//   const role = user.role?.toLowerCase()

//   if (role !== "organizer" && role !== "admin") {
//     return <Navigate to="/app/dashboard" replace />
//   }

//   return <>{children}</>
// }

