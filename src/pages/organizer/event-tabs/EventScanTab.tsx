// src/pages/organizer/event-tabs/EventScanTab.tsx
// Enhanced with live attendance control panel and Scan Result Modal

import { useEffect, useState, useCallback, useRef } from "react";
import ScanAttendance from "@components/organizer/ScanAttendance";
import { useEvent } from "../context/EventContext";
import {
  getLiveAttendance,
  type LiveAttendanceResponse,
  type LiveAttendee,
  type ScanAttendanceResponse,
} from "@api/events.api";

type FilterType = "all" | "checked_in" | "with_guests" | "no_shows";

export default function EventScanTab() {
  const { event } = useEvent();
  const [enabled, setEnabled] = useState(true);
  const [liveData, setLiveData] = useState<LiveAttendanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("all");

  // Modal State
  const [lastScannedAttendee, setLastScannedAttendee] =
    useState<ScanAttendanceResponse | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch live attendance data
  const fetchLiveData = useCallback(async () => {
    if (!event) return;
    try {
      const data = await getLiveAttendance(event.id);
      setLiveData(data);
    } catch (err) {
      console.error("Failed to fetch live attendance:", err);
    } finally {
      setLoading(false);
    }
  }, [event]);

  useEffect(() => {
    fetchLiveData();
    // Refresh every 10 seconds
    const interval = setInterval(fetchLiveData, 10000);
    return () => clearInterval(interval);
  }, [fetchLiveData]);

  // Handle scan result
  const handleScanResult = (result: ScanAttendanceResponse | null) => {
    if (result) {
      setLastScannedAttendee(result);
      setIsModalOpen(true);
      // Refresh live data after scan
      setTimeout(fetchLiveData, 500);
    }
  };

  // Filter attendees
  const getFilteredAttendees = (): LiveAttendee[] => {
    if (!liveData) return [];
    const { attendees } = liveData;

    switch (filter) {
      case "checked_in":
        return attendees.filter((a) => a.status === "checked_in");
      case "with_guests":
        return attendees.filter((a) => a.guests_count > 0);
      case "no_shows":
        return attendees.filter((a) => a.status === "registered");
      default:
        return attendees;
    }
  };

  // Safety guard
  if (!event) {
    return (
      <div className="flex h-[40vh] items-center justify-center text-red-400">
        Event not found.
      </div>
    );
  }

  // Event not approved
  if (event.status !== "approved") {
    return (
      <div className="p-12 text-center bg-white/5 border border-white/10 rounded-2xl">
        <div className="text-4xl mb-4 opacity-50">🚫</div>
        <p className="text-gray-400">
          Scanning is disabled until the event is approved.
        </p>
      </div>
    );
  }

  const counters = liveData?.counters;
  const filteredAttendees = getFilteredAttendees();

  return (
    <div className="space-y-6 relative">
      {/* MODAL POPUP */}
      {isModalOpen && lastScannedAttendee && (
        <ScanResultModal
          attendee={lastScannedAttendee}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {/* ===== A. EVENT HEADER (STICKY) ===== */}
      <div className="sticky top-0 z-10 bg-[#0a0a0f] border-b border-white/10 pb-4 -mt-4 pt-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">{event.title}</h2>
            <p className="text-sm text-gray-400">
              {liveData?.event.community_name || "Loading..."} •{" "}
              {liveData?.event.venue || "TBD"}
            </p>
            {liveData?.event.start_time && (
              <p className="text-xs text-gray-500 mt-1">
                {new Date(liveData.event.start_time).toLocaleString()}
              </p>
            )}
          </div>

          {/* Capacity indicator */}
          {liveData?.event.capacity && (
            <div className="text-right">
              <span className="text-sm text-gray-400">Capacity</span>
              <p className="text-lg font-bold text-white">
                {counters?.total_headcount || 0} / {liveData.event.capacity}
              </p>
            </div>
          )}
        </div>

        {/* ===== LIVE COUNTERS ===== */}
        {counters && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
            <CounterCard
              label="Registered"
              value={counters.total_registered}
              color="blue"
            />
            <CounterCard
              label="Total Headcount"
              value={counters.total_headcount}
              sublabel={`+${counters.total_guests} guests`}
              color="purple"
            />
            <CounterCard
              label="Checked In"
              value={counters.checked_in}
              color="green"
            />

            <CounterCard
              label="No Shows"
              value={counters.no_shows}
              color="red"
            />
          </div>
        )}
      </div>

      {/* ===== B. SCANNER PANEL ===== */}
      <div className="grid grid-cols-1 gap-6">
        {/* Scanner */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white">QR Scanner</h3>
            <button
              onClick={() => setEnabled((v) => !v)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition ${
                enabled
                  ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                  : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
              }`}
            >
              {enabled ? "Disable" : "Enable"}
            </button>
          </div>

          {enabled ? (
            <ScanAttendance
              eventId={event.id}
              onScanResult={handleScanResult}
            />
          ) : (
            <div className="p-12 text-center bg-white/5 border border-white/10 rounded-2xl border-dashed">
              <div className="text-4xl mb-4 opacity-50">📷</div>
              <p className="text-gray-400">Scanner is currently disabled.</p>
            </div>
          )}
        </div>
      </div>

      {/* ===== D. LIVE ATTENDANCE TABLE ===== */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h3 className="text-lg font-semibold text-white">
            Attendance List ({filteredAttendees.length})
          </h3>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            {(["all", "checked_in", "with_guests", "no_shows"] as const).map(
              (f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    filter === f
                      ? "bg-purple-500/30 text-purple-300 border border-purple-500/50"
                      : "bg-white/5 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {f.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </button>
              ),
            )}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : filteredAttendees.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            No attendees match the current filter
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-gray-400">
                  <th className="py-3 px-2">Name</th>
                  <th className="py-3 px-2">Email</th>
                  <th className="py-3 px-2 text-center">Guests</th>
                  <th className="py-3 px-2 text-center">Headcount</th>
                  <th className="py-3 px-2 text-center">Status</th>
                  <th className="py-3 px-2">Check-in</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredAttendees.map((att) => (
                  <tr key={att.id} className="hover:bg-white/5">
                    <td className="py-3 px-2 text-white font-medium">
                      {att.name}
                    </td>
                    <td className="py-3 px-2 text-gray-400">{att.email}</td>
                    <td className="py-3 px-2 text-center text-gray-300">
                      {att.guests_count}
                    </td>
                    <td className="py-3 px-2 text-center text-white font-medium">
                      {att.total_headcount}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <StatusBadge status={att.status} />
                    </td>
                    <td className="py-3 px-2 text-gray-400 text-xs">
                      {att.check_in_time
                        ? new Date(att.check_in_time).toLocaleTimeString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== SUB-COMPONENTS ===== */

function CounterCard({
  label,
  value,
  sublabel,
  color,
}: {
  label: string;
  value: number;
  sublabel?: string;
  color: "blue" | "green" | "red" | "purple" | "cyan";
}) {
  const colorClasses = {
    blue: "bg-blue-500/10 border-blue-500/30 text-blue-400",
    green: "bg-green-500/10 border-green-500/30 text-green-400",
    red: "bg-red-500/10 border-red-500/30 text-red-400",
    purple: "bg-purple-500/10 border-purple-500/30 text-purple-400",
    cyan: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
  };

  return (
    <div className={`p-3 rounded-xl border text-center ${colorClasses[color]}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs opacity-80">{label}</p>
      {sublabel && <p className="text-xs opacity-60 mt-0.5">{sublabel}</p>}
    </div>
  );
}

function ScanResultModal({
  attendee,
  onClose,
}: {
  attendee: ScanAttendanceResponse;
  onClose: () => void;
}) {
  // Click outside handler
  const backdropRef = useRef<HTMLDivElement>(null);
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (backdropRef.current && e.target === backdropRef.current) {
      onClose();
    }
  };

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in"
    >
      <div className="w-full max-w-md bg-[#0f0f13] border border-white/10 rounded-3xl shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10 text-gray-400 transition z-10"
        >
          ✕
        </button>

        {/* Header / Status Color */}
        <div
          className={`h-24 w-full flex items-center justify-center ${
            attendee.action === "check_in"
              ? "bg-green-500/20"
              : "bg-yellow-500/20"
          }`}
        >
          <div
            className={`p-4 rounded-full border-4 shadow-lg ${
              attendee.action === "check_in"
                ? "border-green-500 bg-green-500 text-white"
                : "border-yellow-500 bg-yellow-500 text-black"
            }`}
          >
            {attendee.action === "check_in" && (
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}

            {attendee.action === "already_completed" && (
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            )}
          </div>
        </div>

        <div className="p-8 text-center space-y-2">
          <h2 className="text-2xl font-bold text-white mb-1">
            {attendee.attendee_name}
          </h2>
          <p className="text-gray-400">{attendee.attendee_email}</p>

          <div className="py-2">
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider ${
                attendee.action === "check_in"
                  ? "bg-green-500/20 text-green-400"
                  : "bg-yellow-500/20 text-yellow-400"
              }`}
            >
              {attendee.message}
            </span>
          </div>
        </div>

        <div className="bg-white/5 border-t border-white/5 p-6 grid grid-cols-2 gap-4 text-sm">
          <DetailRow label="Guests" value={String(attendee.guests_count)} />
          <DetailRow
            label="Total Headcount"
            value={String(attendee.total_headcount)}
          />
          <DetailRow
            label="Registration"
            value={
              attendee.registration_time
                ? new Date(attendee.registration_time).toLocaleDateString()
                : "-"
            }
          />
          <DetailRow
            label="Certificate"
            value={
              attendee.certificate_issued
                ? "Issued"
                : attendee.certificate_eligible
                  ? "Eligible"
                  : "No"
            }
          />
        </div>

        <div className="p-4 bg-black/20 text-center">
          <button
            onClick={onClose}
            className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition"
          >
            Scan Next
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <span className="text-gray-500 text-xs block mb-1">{label}</span>
      <p className="text-white font-medium">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: "registered" | "checked_in" }) {
  const classes = {
    registered: "bg-gray-500/20 text-gray-300",
    checked_in: "bg-green-500/20 text-green-300",
  };

  const labels = {
    registered: "Pending",
    checked_in: "In",
  };

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${classes[status]}`}
    >
      {labels[status]}
    </span>
  );
}
