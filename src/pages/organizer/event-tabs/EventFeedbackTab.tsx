import { useEffect, useState } from "react"
import { getOrganizerFeedback } from "@api/organizer.api"
import type { OrganizerFeedback } from "@models/organizer"
import { useEvent } from "../context/EventContext"

export default function EventFeedbackTab() {
  const { event } = useEvent()
  const [feedback, setFeedback] = useState<OrganizerFeedback[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!event) return

    async function load() {
      try {
        const data = await getOrganizerFeedback(event.id)
        setFeedback(data)
      } catch (err) {
        console.error("Failed to load feedback", err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [event])

  if (loading) return <div className="text-gray-400">Loading feedback...</div>

  if (feedback.length === 0) {
    return (
        <div className="flex h-[40vh] items-center justify-center text-gray-500 flex-col gap-2">
            <span className="text-2xl">💬</span>
            No feedback yet.
        </div>
    )
  }

  const avgRating = feedback.reduce((acc, f) => acc + f.rating, 0) / feedback.length

  return (
    <div className="space-y-8">
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Attendee Feedback</h2>
            <div className="flex items-center gap-3 bg-white/5 py-2 px-4 rounded-xl border border-white/10">
                <span className="text-gray-400 text-sm">Average Rating</span>
                <span className="text-xl font-bold text-yellow-400">★ {avgRating.toFixed(1)}</span>
                <span className="text-gray-500 text-xs">({feedback.length} reviews)</span>
            </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
            {feedback.map(item => (
                <div key={item.id} className="bg-white/5 border border-white/10 p-4 rounded-xl">
                    <div className="flex justify-between mb-2">
                        <div className="font-bold text-white">{item.username}</div>
                        <div className="text-yellow-400 text-sm font-bold">
                            {"★".repeat(item.rating)}
                            <span className="text-gray-600 font-normal">{"★".repeat(5-item.rating)}</span>
                        </div>
                    </div>
                    {item.comment && (
                        <p className="text-gray-300 text-sm italic">"{item.comment}"</p>
                    )}
                    <div className="mt-2 text-xs text-gray-500">
                        {new Date(item.created_at).toLocaleDateString()}
                    </div>
                </div>
            ))}
        </div>
    </div>
  )
}
