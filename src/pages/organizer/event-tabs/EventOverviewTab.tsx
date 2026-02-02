import { Card } from "@components/ui/Card";
import { useEvent } from "@pages/organizer/context/EventContext";

/* ---------------- HELPERS ---------------- */

function formatDateRange(start: string, end: string): string {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const sameDay = startDate.toDateString() === endDate.toDateString();

  if (sameDay) {
    return `${startDate.toLocaleDateString()} • ${startDate.toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    )} – ${endDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  }

  return `${startDate.toLocaleString()} → ${endDate.toLocaleString()}`;
}

/* ---------------- COMPONENT ---------------- */

export default function EventOverviewTab() {
  const { event } = useEvent();

  const isDraft = event.status === "draft";
  const isApproved = event.status === "approved";
  const isCompleted = event.status === "rejected";

  return (
    <div className="space-y-8">
      {/* EVENT META */}
      <Card className="p-6 space-y-3">
        <h2 className="text-lg font-semibold text-white">Event Details</h2>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-400 block text-xs uppercase tracking-wider mb-1">
              Schedule
            </span>
            <span className="text-white block">
              {formatDateRange(event.start_time, event.end_time)}
            </span>
          </div>

          <div>
            <span className="text-gray-400 block text-xs uppercase tracking-wider mb-1">
              Status
            </span>
            <span className="capitalize text-white">{event.status}</span>
          </div>

          <div>
            <span className="text-gray-400 block text-xs uppercase tracking-wider mb-1">
              Type
            </span>
            <span className="capitalize text-white">{event.event_type}</span>
          </div>

          <div>
            <span className="text-gray-400 block text-xs uppercase tracking-wider mb-1">
              Ticketing
            </span>
            {event.is_paid ? (
              <span className="text-green-300 font-medium">
                Paid • {event.currency} {event.price}
              </span>
            ) : (
              <span className="text-gray-300">Free Event</span>
            )}
          </div>

          <div>
            <span className="text-gray-400 block text-xs uppercase tracking-wider mb-1">
              Capacity
            </span>
            <span className="text-white">
              {event.capacity > 0 ? event.capacity : "Unlimited"}
            </span>
          </div>

          <div>
            <span className="text-gray-400 block text-xs uppercase tracking-wider mb-1">
              Waitlist
            </span>
            <span
              className={
                event.waitlist_enabled ? "text-orange-300" : "text-gray-500"
              }
            >
              {event.waitlist_enabled ? "Enabled" : "Disabled"}
            </span>
          </div>
        </div>
      </Card>

      {/* STATE MESSAGING */}
      {isDraft && (
        <Card className="border-yellow-500/30 bg-yellow-500/10 p-6 text-yellow-300">
          <h3 className="font-semibold mb-1">Draft Event</h3>
          <p className="text-sm text-yellow-200/80">
            This event is still in draft. Registrations and QR scanning will be
            disabled until the event is approved.
          </p>
        </Card>
      )}

      {isApproved && (
        <Card className="border-green-500/30 bg-green-500/10 p-6 text-green-300">
          <h3 className="font-semibold mb-1">Event Approved</h3>
          <p className="text-sm text-green-200/80">
            Registrations are open. QR codes will be available to participants
            after successful registration.
          </p>
        </Card>
      )}

      {isCompleted && (
        <Card className="border-purple-500/30 bg-purple-500/10 p-6 text-purple-300">
          <h3 className="font-semibold mb-1">Event Completed</h3>
          <p className="text-sm text-purple-200/80">
            Attendance is locked. Certificates are auto-issued to attendees who
            completed check-in.
          </p>
        </Card>
      )}

      {/* SYSTEM NOTES */}
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-white mb-2">System Notes</h3>
        <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
          <li>QR scanning is available only during the event time window.</li>
          <li>Certificates are issued automatically after attendance.</li>
          <li>
            Manual certificate issuing is available in the Certificates tab.
          </li>
        </ul>
      </Card>
    </div>
  );
}
