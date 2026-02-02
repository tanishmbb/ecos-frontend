import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  getOrganizerRegistrations,
  updateOrganizerRegistrationStatus,
} from "@api/organizer.api";
import type { OrganizerRegistration } from "@models/organizer";

export default function EventRegistrationsTab() {
  const { id } = useParams();
  const eventId = Number(id);

  const [registrations, setRegistrations] = useState<OrganizerRegistration[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ---------------- LOAD DATA ---------------- */
  /* ---------------- LOAD DATA ---------------- */
  const loadRegistrations = useCallback(async () => {
    if (!eventId) return;
    try {
      setLoading(true);
      const data = await getOrganizerRegistrations(eventId);
      setRegistrations(data);
      setError(null);
    } catch (err) {
      console.error("Failed to load registrations", err);
      setError("Failed to load registrations.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  /* ---------------- ACTIONS ---------------- */
  async function handleStatusChange(
    regId: number,
    newStatus: "approved" | "rejected",
  ) {
    try {
      // Optimistic update (optional, but let's just reload for safety)
      await updateOrganizerRegistrationStatus(regId, newStatus);
      loadRegistrations();
    } catch (err) {
      console.error("Failed to update status", err);
      alert("Failed to update registration status");
    }
  }

  /* ---------------- HELPERS ---------------- */
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "text-green-400 bg-green-500/10";
      case "pending":
        return "text-yellow-400 bg-yellow-500/10";
      case "waitlisted":
        return "text-orange-400 bg-orange-500/10";
      case "rejected":
        return "text-red-400 bg-red-500/10";
      case "canceled":
        return "text-gray-400 bg-gray-500/10";
      case "attended":
        return "text-blue-400 bg-blue-500/10";
      default:
        return "text-gray-400";
    }
  };

  /* ---------------- RENDER ---------------- */
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 animate-pulse">
        Loading registrations...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-400 bg-red-500/10 rounded-2xl border border-red-500/20">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          Registrations
          <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs text-gray-400 font-normal">
            {registrations.length}
          </span>
        </h3>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // Use relative path for API call (handled by proxy or base URL)
              const baseUrl =
                import.meta.env.VITE_API_URL || "http://localhost:8000";
              window.location.href = `${baseUrl}/api/events/organizer/export/registrations/${eventId}/`;
              // NOTE: In production, use env var for host
            }}
            className="text-green-400 border-green-500/20 hover:bg-green-500/10 gap-2"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 16v1a3 3 0 003 3h10a3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              ></path>
            </svg>
            Export CSV
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setLoading(true);
              loadRegistrations();
            }}
            title="Refresh"
            className="w-8 h-8 p-0"
          >
            <svg
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-black/20 text-gray-400 text-xs font-bold uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4 text-center">Headcount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Registered At</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {registrations.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-gray-500 italic"
                >
                  No registrations found.
                </td>
              </tr>
            )}
            {registrations.map((reg) => (
              <tr key={reg.id} className="hover:bg-white/5 transition group">
                <td className="px-6 py-4">
                  <div className="font-medium text-white group-hover:text-green-400 transition-colors">
                    {reg.username}
                  </div>
                  <div className="text-xs text-gray-500">ID: {reg.user}</div>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex flex-col items-center">
                    <span className="text-lg font-bold text-white">
                      {1 + (reg.guests_count || 0)}
                    </span>
                    {(reg.guests_count || 0) > 0 && (
                      <span className="text-xs text-gray-500">
                        +{reg.guests_count} guest
                        {reg.guests_count > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 rounded text-xs font-bold uppercase ${getStatusColor(
                      reg.status,
                    )}`}
                  >
                    {reg.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-400">
                  {new Date(reg.registered_at).toLocaleDateString()}{" "}
                  <span className="text-gray-600 text-xs">
                    at {new Date(reg.registered_at).toLocaleTimeString()}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  {reg.status === "pending" && (
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(reg.id, "approved")}
                        className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20"
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleStatusChange(reg.id, "rejected")}
                        className="text-xs py-1 h-auto"
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                  {reg.status === "approved" && (
                    <span className="text-xs text-green-500 flex items-center justify-end gap-1 font-medium bg-green-500/5 px-2 py-1 rounded-lg border border-green-500/10">
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        ></path>
                      </svg>
                      Confirmed
                    </span>
                  )}
                  {reg.status === "rejected" && (
                    <span className="text-xs text-red-500 flex items-center justify-end gap-1 font-medium bg-red-500/5 px-2 py-1 rounded-lg border border-red-500/10">
                      Rejected
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
