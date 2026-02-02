import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import { fetchUpcomingPublicEvents } from "@api/events.api"

interface PublicEventCard {
  id: number
  title: string
  start_time: string
  end_time: string
  community_id: number
  is_public: boolean
  registrations_count: number
}

export default function PublicEventsPage() {
  const [events, setEvents] = useState<PublicEventCard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadEvents() {
      try {
        const data = await fetchUpcomingPublicEvents()
        if (!cancelled) setEvents(data)
      } catch {
        if (!cancelled) setError("Failed to load events")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadEvents()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Loading events…
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        {error}
      </div>
    )
  }

  if (events.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        No upcoming events
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white px-6 py-12">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Upcoming Events</h1>

        <div className="space-y-4">
          {events.map((event) => (
            <Link
              key={event.id}
              to={`/events/${event.id}`}
              className="block border border-white/10 rounded-2xl p-6 hover:bg-white/5 transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold">{event.title}</h2>
                  <div className="text-sm text-gray-400 mt-1">
                    {new Date(event.start_time).toLocaleString()}
                  </div>
                </div>

                <div className="text-sm text-gray-500">
                  {event.registrations_count} registered
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
