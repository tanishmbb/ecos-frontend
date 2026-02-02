// src/components/organizer/OrganizerEventSelector.tsx

interface ManagedEvent {
  id: number
  title: string
}

interface Props {
  events: ManagedEvent[]
  value: number | null
  onChange: (id: number) => void
}

export default function OrganizerEventSelector({ events, value, onChange }: Props) {
  if (events.length === 0) {
    return (
      <div className="p-4 bg-yellow-900/10 border border-yellow-800 rounded-lg text-yellow-500 text-sm">
        No active events found. Create an event in the admin panel first.
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-400">Select Event to Manage</label>
      <select
        value={value || ""}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
      >
        <option value="" disabled>-- Choose Event --</option>
        {events.map((e) => (
          <option key={e.id} value={e.id} className="bg-gray-900">
            {e.title}
          </option>
        ))}
      </select>
    </div>
  )
}
