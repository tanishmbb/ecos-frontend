// src/components/teams/TeamCard.tsx - Enhanced UX

import { Users, Lock, CheckCircle, UserPlus } from "lucide-react";
import type { EventTeam } from "@api/teams";

interface Props {
  team: EventTeam;
  onJoinRequest?: (teamId: number) => void;
  showActions?: boolean;
}

export default function TeamCard({
  team,
  onJoinRequest,
  showActions = true,
}: Props) {
  const isUserMember = false; // TODO: Check if current user is member
  const canJoin =
    showActions &&
    !isUserMember &&
    !team.is_locked &&
    !team.is_full &&
    onJoinRequest;

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 hover:border-white/20 hover:bg-white/[0.07] transition-all group">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg sm:text-xl font-bold text-white mb-1.5 truncate">
            {team.name}
          </h3>
          <p className="text-sm text-gray-400">
            Created by{" "}
            <span className="text-gray-300 font-medium">
              {team.creator_name}
            </span>
          </p>
        </div>

        {/* Status Badges */}
        <div className="flex flex-col gap-2 items-end shrink-0">
          {team.is_locked && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400 bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg">
              <Lock className="w-3.5 h-3.5" />
              <span>Locked</span>
            </div>
          )}
          {team.is_full && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-1 rounded-lg">
              <span>Full</span>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {team.description && (
        <p className="text-sm sm:text-base text-gray-300 mb-4 leading-relaxed line-clamp-2">
          {team.description}
        </p>
      )}

      {/* Skills */}
      {team.skills_needed.length > 0 && (
        <div className="mb-5">
          <p className="text-xs font-medium text-gray-500 mb-2.5 uppercase tracking-wide">
            Skills Needed
          </p>
          <div className="flex flex-wrap gap-2">
            {team.skills_needed.map((skill, idx) => (
              <span
                key={idx}
                className="text-xs sm:text-sm font-medium bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1.5 rounded-lg"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 sm:pt-5 border-t border-white/10">
        {/* Team Size */}
        <div className="flex items-center gap-2 text-sm sm:text-base text-gray-300">
          <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
            <Users className="w-4 h-4 text-gray-400" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">
              {team.current_size}
            </span>
            <span className="text-gray-500">/</span>
            <span className="text-gray-400">{team.max_size}</span>
            <span className="text-gray-500 text-xs sm:text-sm">members</span>
          </div>
        </div>

        {/* Actions */}
        {canJoin && (
          <button
            onClick={() => onJoinRequest(team.id)}
            className="flex items-center justify-center gap-2 text-sm sm:text-base bg-purple-600 hover:bg-purple-500 text-white font-semibold px-4 sm:px-5 py-2.5 rounded-lg transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 min-h-11 w-full sm:w-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Request to Join</span>
          </button>
        )}

        {isUserMember && (
          <div className="flex items-center gap-2 text-sm sm:text-base text-green-400 font-medium bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-lg">
            <CheckCircle className="w-4 h-4" />
            <span>You're a Member</span>
          </div>
        )}

        {!canJoin && !isUserMember && team.is_full && (
          <div className="text-sm text-yellow-400 font-medium">
            Team is full
          </div>
        )}

        {!canJoin && !isUserMember && team.is_locked && !team.is_full && (
          <div className="text-sm text-gray-400 font-medium">
            Team is locked
          </div>
        )}
      </div>
    </div>
  );
}
