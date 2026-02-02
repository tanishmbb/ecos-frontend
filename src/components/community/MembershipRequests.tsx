import { useEffect, useState } from "react";
import {
  fetchMembershipApplications,
  reviewMembershipApplication,
} from "@api/communities.api";
import type { CommunityApplication } from "@models/community";
import { useCommunity } from "@community/hooks";
import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";

export default function MembershipRequests() {
  const { activeMembership, isOrganizer } = useCommunity();
  const [requests, setRequests] = useState<CommunityApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeMembership || !isOrganizer) {
      setLoading(false);
      return;
    }
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMembership, isOrganizer]);

  const loadRequests = async () => {
    try {
      const data = await fetchMembershipApplications(
        activeMembership!.community
      );
      // Filter only pending for now
      setRequests(data.filter((r) => r.status === "pending"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (appId: number, action: "approve" | "reject") => {
    if (!activeMembership) return;
    try {
      await reviewMembershipApplication(
        activeMembership.community,
        appId,
        action
      );
      loadRequests(); // Refresh
    } catch (err) {
      console.error("Failed to review", err);
      alert("Failed to process request");
    }
  };

  if (!isOrganizer) return null;
  if (loading)
    return <div className="text-gray-400 p-4">Loading requests...</div>;

  if (requests.length === 0) {
    return (
      <div className="text-center p-8 text-gray-500 bg-white/5 rounded-xl border border-white/5 border-dashed">
        No pending membership applications.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white mb-4">
        Pending Applications
      </h2>
      {requests.map((req) => (
        <Card key={req.id} className="p-6 border-l-4 border-l-purple-500">
          <div className="flex flex-col md:flex-row gap-6 justify-between items-start">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                {req.avatar_url ? (
                  <img
                    src={req.avatar_url}
                    className="w-8 h-8 rounded-full"
                    alt=""
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-purple-900 flex items-center justify-center font-bold">
                    {req.username[0]}
                  </div>
                )}
                <h3 className="text-lg font-semibold text-white">
                  {req.username}
                </h3>
                <span className="text-xs text-gray-400 bg-black/30 px-2 py-0.5 rounded">
                  Applied {new Date(req.created_at).toLocaleDateString()}
                </span>
              </div>

              <div className="mt-4 p-3 bg-white/5 rounded-lg">
                <div className="text-xs text-gray-400 uppercase mb-1">
                  Intent
                </div>
                <p className="text-gray-200">{req.intent}</p>
              </div>

              <div className="mt-2">
                <div className="text-xs text-gray-400 uppercase mb-1">
                  Skills
                </div>
                <div className="flex flex-wrap gap-2">
                  {req.skills.map((skill: string, i: number) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded bg-blue-500/20 text-blue-300 text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 min-w-30">
              <Button
                variant="primary"
                onClick={() => handleReview(req.id, "approve")}
                className="bg-green-600 hover:bg-green-500"
              >
                Approve
              </Button>
              <Button
                variant="outline"
                onClick={() => handleReview(req.id, "reject")}
                className="border-red-500/50 text-red-400 hover:bg-red-900/20"
              >
                Reject
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
