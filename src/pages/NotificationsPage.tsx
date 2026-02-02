// src/pages/NotificationsPage.tsx

import { useEffect, useState } from "react"

import { getMyNotifications } from "@api/notifications.api"
import type { Notification } from "@models/notification"

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function load() {
      try {
        const data = await getMyNotifications(true)
        if (mounted) {
          setNotifications(data)
        }
      } catch {
        // non-blocking page — ignore
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()

    return () => {
      mounted = false
    }
  }, [])

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-10 space-y-4 px-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-white/5 animate-pulse border border-white/5"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 pb-20">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Notifications</h1>
        <div className="bg-white/10 px-3 py-1 rounded-full text-xs font-medium text-gray-300">
          {notifications.length} Unread
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-white/10 rounded-3xl bg-white/5">
          <div className="text-4xl mb-4">🔕</div>
          <p className="text-gray-400 font-medium">
            You’re all caught up!
          </p>
          <p className="text-sm text-gray-600 mt-2">
            No unread notifications.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="relative p-6 rounded-2xl border bg-white/5 border-purple-500/40 text-white shadow-lg shadow-purple-900/10"
            >
              <div className="absolute top-6 right-6 h-3 w-3 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" />

              <div className="pr-8">
                <h3 className="font-semibold text-lg mb-2">
                  {n.title}
                </h3>

                {n.message && (
                  <p className="text-sm opacity-80 leading-relaxed mb-3">
                    {n.message}
                  </p>
                )}

                <div className="text-xs opacity-50 font-mono">
                  {new Date(n.created_at).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
