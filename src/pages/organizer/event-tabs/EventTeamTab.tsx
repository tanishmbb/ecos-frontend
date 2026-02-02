// src/pages/organizer/event-tabs/EventTeamTab.tsx

import { Card } from "@components/ui/Card";
import { useEffect, useState } from "react";

import { useEvent } from "@organizer/context/EventContext";
import {
  getOrganizerEventTeam,
  updateOrganizerEventTeamMember,
  removeOrganizerEventTeamMember,
} from "@api/organizer.api";
import type { OrganizerTeamMember, EventTeamRole } from "@models/organizer";

/* ---------------- COMPONENT ---------------- */

export default function EventTeamTab() {
  const { event } = useEvent();

  const [members, setMembers] = useState<OrganizerTeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ---------------- LOAD TEAM ---------------- */

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    async function loadTeam() {
      try {
        const data = await getOrganizerEventTeam(event.id);
        if (mounted) setMembers(data);
      } catch {
        if (mounted) setError("Unable to load event team.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadTeam();
    return () => {
      mounted = false;
    };
  }, [event.id]);

  /* ---------------- ROLE CHANGE ---------------- */

  async function handleRoleChange(
    member: OrganizerTeamMember,
    role: EventTeamRole | null
  ) {
    try {
      if (!role) {
        await removeOrganizerEventTeamMember(event.id, member.id);
        setMembers((prev) => prev.filter((m) => m.id !== member.id));
        return;
      }

      if (member.role) {
        const updated = await updateOrganizerEventTeamMember(
          event.id,
          member.id,
          { role }
        );
        setMembers((prev) =>
          prev.map((m) => (m.id === member.id ? updated : m))
        );
      }
    } catch {
      alert("Failed to update event role.");
    }
  }

  /* ---------------- STATES ---------------- */

  if (loading) {
    return (
      <div className="flex h-[40vh] items-center justify-center text-gray-400">
        Loading team…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[40vh] items-center justify-center text-red-400">
        {error}
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="flex h-[40vh] items-center justify-center text-gray-400">
        No event team members assigned yet.
      </div>
    );
  }

  /* ---------------- RENDER ---------------- */

  return (
    <div className="space-y-6">
      <Card className="p-4 text-sm text-gray-400">
        Event roles are scoped to this event and do not affect community
        permissions.
      </Card>

      <Card className="p-0 overflow-hidden">
        <table className="w-full">
          <thead className="bg-white/5">
            <tr className="text-left text-sm text-gray-400">
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Event Role</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr
                key={member.id}
                className="border-t border-white/5 text-sm text-gray-300 hover:bg-white/5"
              >
                <td className="px-4 py-3 text-white font-medium">
                  {member.username ?? `User #${member.user}`}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={member.role}
                    onChange={(e) =>
                      handleRoleChange(
                        member,
                        e.target.value
                          ? (e.target.value as EventTeamRole)
                          : null
                      )
                    }
                    className="bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition"
                  >
                    <option value="host">Host</option>
                    <option value="co_host">Co-host</option>
                    <option value="volunteer">Volunteer</option>
                    <option value="">Remove</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
