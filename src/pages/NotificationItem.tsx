import { type Notification } from "types/notification"

export default function NotificationItem({
  notification,
}: {
  notification: Notification
}) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
      <div className="flex justify-between items-start gap-4">
        <div>
          <div className="font-medium mb-1">
            {notification.title ?? "Notification"}
          </div>

          {notification.message && (
            <p className="text-sm text-gray-400">
              {notification.message}
            </p>
          )}
        </div>

        <div className="text-xs text-gray-500 whitespace-nowrap">
          {new Date(notification.created_at).toLocaleString()}
        </div>
      </div>
    </div>
  )
}
