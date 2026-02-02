//src/components/communities/CommunityEventsList.tsx
import { Link } from "react-router-dom"
import { useMemo, useState } from "react"

interface Event {
  id: number
  title: string
  description?: string
  start_time: string
  end_time: string
  venue?: string | null
  banner?: string | null
}

interface Props {
  events: Event[]
  count: number
}

export default function CommunityEventsList({
  events,
  count,
}: Props) {
const { upcoming, past } = useMemo(() => {
  const now = new Date()

    const upcoming: Event[] = []
    const past: Event[] = []

    events.forEach((event) => {
      const end = new Date(event.end_time)
      if (end >= now) upcoming.push(event)
      else past.push(event)
    })

    return { upcoming, past }
  }, [events])

  const [showPast, setShowPast] = useState(false)

  return (
    <section className="pb-20">
      <h2 className="text-lg md:text-xl font-semibold mb-6">
        Events ({count})
      </h2>

      {/* UPCOMING */}
      {upcoming.length === 0 && (
        <div className="rounded-xl bg-white/5 border border-white/10 p-6 text-gray-400 mb-8">
          No upcoming public events.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {upcoming.map((event) => (
          <Link
            key={event.id}
            to={`/events/${event.id}`}
            className="group rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-white/20 transition"
          >
            {/* Banner */}
            {event.banner && (
              <div className="h-36 overflow-hidden">
                <img
                  src={event.banner}
                  alt={event.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition"
                />
              </div>
            )}

            <div className="p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-base line-clamp-2">
                  {event.title}
                </h3>

                <span className="text-xs px-2 py-1 rounded bg-green-500/10 text-green-400">
                  Upcoming
                </span>
              </div>

              <p className="text-sm text-gray-400 mb-2">
                {new Date(event.start_time).toLocaleString()} →{" "}
                {new Date(event.end_time).toLocaleString()}
              </p>

              {event.venue && (
                <p className="text-xs text-gray-500">
                  📍 {event.venue}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* PAST EVENTS */}
      {past.length > 0 && (
        <div className="mt-12">
          <button
            onClick={() => setShowPast((v) => !v)}
            className="text-sm text-gray-400 hover:text-white mb-4"
          >
            {showPast
              ? "Hide past events"
              : `Show past events (${past.length})`}
          </button>

          {showPast && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {past.map((event) => (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="rounded-2xl p-5 bg-white/5 border border-white/10 hover:border-white/20 transition"
                >
                  <h3 className="font-semibold mb-1">
                    {event.title}
                  </h3>

                  <p className="text-sm text-gray-400">
                    {new Date(event.start_time).toLocaleString()} →{" "}
                    {new Date(event.end_time).toLocaleString()}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
