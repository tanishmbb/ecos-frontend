import { useEffect, useState } from "react"

import { getOrganizerEventStats } from "@api/organizer.api"
import type { OrganizerEventStats } from "@models/organizer"

interface Props {
  eventId: number | null
}

// Defined outside to avoid re-creation
const StatItem = ({
  label,
  value,
  sub,
}: {
  label: string
  value: string | number
  sub?: string
}) => (
  <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
    <div className="text-2xl font-bold text-white">
      {value}
    </div>
    <div className="text-xs text-gray-400 uppercase font-medium">
      {label}
    </div>
    {sub && (
      <div className="text-xs text-gray-600 mt-1">
        {sub}
      </div>
    )}
  </div>
)

export default function OrganizerStats({ eventId }: Props) {
  const [stats, setStats] = useState<OrganizerEventStats | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (eventId === null) {
      setStats(null)
      return
    }

    let mounted = true
    setLoading(true)

    async function load(id: number) {
      try {
        const data = await getOrganizerEventStats(id)
        if (mounted) setStats(data)
      } catch (err) {
        console.error("Stats fetch failed", err)
        if (mounted) setStats(null)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load(eventId)
    return () => {
      mounted = false
    }
  }, [eventId])

  if (!eventId) {
    return (
      <div className="h-48 rounded-2xl border border-dashed border-white/10 flex items-center justify-center text-gray-500">
        Select an event to view data
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-4 text-gray-400 animate-pulse">
        Loading analytics…
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="p-4 text-red-400">
        Data unavailable
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <StatItem
        label="Registrations"
        value={stats.total_registrations}
      />
      <StatItem
        label="Checked In"
        value={stats.checked_in}
      />
      <div className="col-span-2">
        <div className="p-4 bg-purple-900/10 border border-purple-500/20 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-gray-400 text-sm">
              Attendance Rate
            </div>
            <div className="text-xl font-bold text-purple-300">
              {Math.round(stats.attendance_rate || 0)}%
            </div>
          </div>
          <div className="h-10 w-10 rounded-full border-4 border-purple-500 flex items-center justify-center text-[10px] text-white font-bold">
            {Math.round(stats.attendance_rate || 0)}%
          </div>
        </div>
      </div>
    </div>
  )
}
