import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import { useEffect, useState } from "react";
import { useCommunity } from "@community/hooks";
import { fetchCommunityMembers } from "@api/communities.api";
import MembershipRequests from "@components/community/MembershipRequests";

interface Member {
  id: number;
  username: string;
  role: string;
  joined_at: string;
  avatar_url?: string;
}

export default function CommunityMembersPage() {
  const { activeMembership, isOrganizer } = useCommunity();

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeMembership) return;

    async function load() {
      try {
        const data = await fetchCommunityMembers(activeMembership!.community);
        setMembers(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load members.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeMembership]);

  if (!activeMembership)
    return <div className="p-8 text-gray-400">Select a community first.</div>;
  if (loading)
    return <div className="p-8 text-gray-400">Loading members...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Community Members</h1>
      </div>

      {/* Membership Requests Section for Organizers */}
      {isOrganizer && <MembershipRequests />}

      <Card className="p-0 overflow-hidden">
        {error && <div className="p-4 bg-red-500/10 text-red-400">{error}</div>}

        <table className="w-full text-left">
          <thead className="bg-white/5 text-gray-400 text-xs uppercase">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Joined</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm text-gray-300">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-white/5 transition">
                <td className="px-6 py-4 font-medium text-white">
                  {member.username}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 rounded text-xs font-bold uppercase
                                ${
                                  member.role === "owner"
                                    ? "bg-purple-900 text-purple-200"
                                    : member.role === "admin"
                                    ? "bg-blue-900 text-blue-200"
                                    : "bg-gray-800 text-gray-400"
                                }`}
                  >
                    {member.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {new Date(member.joined_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-500 hover:text-white"
                  >
                    Manage
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {members.length === 0 && (
          <div className="p-8 text-center text-gray-500">No members found.</div>
        )}
      </Card>
    </div>
  );
}
