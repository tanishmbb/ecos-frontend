import OrganizerStats from "@components/organizer/OrganizerStats"
import { useEvent } from "../context/EventContext"

export default function EventAnalyticsTab() {
  const { event } = useEvent()

  if (!event) {
    return (
      <div className="flex h-[40vh] items-center justify-center text-gray-400">
        Event not found
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">
        Event Analytics
      </h2>

      <OrganizerStats eventId={event.id} />
    </div>
  )
}
