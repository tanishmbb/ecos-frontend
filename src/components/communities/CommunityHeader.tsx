//  src/components/communities/CommunityHeader.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { MembershipApplicationModal } from "@components/community/MembershipApplicationModal";

interface Props {
  community: {
    id: number;
    name: string;
    description?: string;
    logo_url?: string | null;
    primary_color?: string;
  };
  isAuthenticated: boolean;
  isMember: boolean;
  isParticipant?: boolean;
  onJoin: () => void;
}

export default function CommunityHeader({
  community,
  isAuthenticated,
  isMember,
  isParticipant,
  onJoin,
}: Props) {
  const accent = community.primary_color || "#8b5cf6";
  const [isApplyModalOpen, setApplyModalOpen] = useState(false);

  return (
    <section className="relative mt-10 mb-12">
      <MembershipApplicationModal
        isOpen={isApplyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        communityId={community.id}
      />

      {/* Glow */}
      <div
        className="absolute -inset-1 rounded-3xl blur opacity-25"
        style={{
          background: `linear-gradient(90deg, ${accent}, transparent)`,
        }}
      />

      {/* Card */}
      <div className="relative rounded-3xl p-6 md:p-8 bg-black/60 border border-white/10 backdrop-blur">
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
          {/* Logo */}
          {community.logo_url && (
            <img
              src={community.logo_url}
              alt={community.name}
              className="w-16 h-16 rounded-xl object-cover border border-white/10"
            />
          )}

          {/* Info */}
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold">{community.name}</h1>

            {community.description && (
              <p className="text-gray-400 mt-2 max-w-2xl">
                {community.description}
              </p>
            )}

            <div className="mt-4 text-xs text-gray-500">
              Public community on COS
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3">
            {!isAuthenticated && (
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl border border-white/20 text-sm hover:border-white/40 transition"
              >
                Login to Join
              </Link>
            )}

            {isAuthenticated && !isMember && !isParticipant && (
              <button
                onClick={onJoin}
                className="px-4 py-2 rounded-xl bg-white text-black text-sm font-medium hover:opacity-90 transition"
              >
                Join Community
              </button>
            )}

            {isAuthenticated && isParticipant && !isMember && (
              <button
                onClick={() => setApplyModalOpen(true)}
                className="px-4 py-2 rounded-xl border border-purple-500 text-purple-400 text-sm font-medium hover:bg-purple-900/20 transition"
              >
                Apply for Membership
              </button>
            )}

            {isAuthenticated && isMember && (
              <div className="flex gap-2">
                <span className="px-4 py-2 rounded-xl border border-white/20 text-sm text-gray-300">
                  Joined
                </span>
                <Link
                  to="/app/dashboard/governance"
                  className="px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition flex items-center"
                >
                  Tasks
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
