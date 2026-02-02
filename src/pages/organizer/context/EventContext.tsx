/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext } from "react"
import type { OrganizerEvent } from "@models/organizer"

interface EventContextValue {
  event: OrganizerEvent
}

const EventContext = createContext<EventContextValue | null>(null)

export function useEvent() {
  const ctx = useContext(EventContext)
  if (!ctx) {
    throw new Error("useEvent must be used inside <EventProvider>")
  }
  return ctx
}

export function EventProvider({
  event,
  children,
}: {
  event: OrganizerEvent
  children: React.ReactNode
}) {
  return (
    <EventContext.Provider value={{ event }}>
      {children}
    </EventContext.Provider>
  )
}
