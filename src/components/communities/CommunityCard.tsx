//src/components/communities/CommunityCard.tsx
import { Link, useNavigate } from "react-router-dom";
import type { Community } from "@models/community";
import { Users, ArrowRight, UserPlus } from "lucide-react";

interface Props {
  community: Community;
  isAuthenticated: boolean;
  isMember: boolean;
  onJoin: (id: number) => Promise<void>;
}

export default function CommunityCard({
  community,
  isAuthenticated,
  isMember,
  onJoin,
}: Props) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/cos/${community.slug}`)}
      className="
        group relative
        cursor-pointer
        rounded-2xl p-5 sm:p-6
        bg-white/5 border border-white/10
        backdrop-blur-sm
        hover:border-purple-500/30 hover:bg-white/[0.07] hover:shadow-lg hover:shadow-purple-500/10
        transition-all duration-300
        flex flex-col h-full
        overflow-hidden
      "
    >
      {/* Decorative gradient blob */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all duration-500" />

      {/* Header */}
      <div className="relative flex items-start gap-4 mb-4">
        {community.logo_url ? (
          <img
            src={community.logo_url}
            alt={community.name}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover bg-white/5 border border-white/10 shadow-lg group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center font-bold text-xl text-white">
            {community.name.charAt(0)}
          </div>
        )}

        <div className="flex-1 min-w-0 pt-1">
          <h3 className="text-lg font-bold text-white truncate pr-2 group-hover:text-purple-300 transition-colors">
            {community.name}
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1">
            <Users className="w-3.5 h-3.5" />
            <span>{community.member_count || 0} members</span>
          </div>
        </div>
      </div>

      {/* Description */}
      {community.description && (
        <p className="relative text-sm text-gray-400 line-clamp-2 mb-6 leading-relaxed group-hover:text-gray-300 transition-colors flex-1">
          {community.description}
        </p>
      )}

      {/* Actions */}
      <div
        className="relative mt-auto pt-4 border-t border-white/5"
        onClick={(e) => e.stopPropagation()} // ⛔ prevent card click
      >
        {!isAuthenticated ? (
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium rounded-xl border border-white/10 hover:bg-white/5 hover:border-white/20 hover:text-white text-gray-300 transition-all"
          >
            <span>Login to Join</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : isAuthenticated && !isMember ? (
          <button
            onClick={() => onJoin(community.id)}
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-bold rounded-xl bg-white text-black hover:bg-gray-100 transform active:scale-95 transition-all shadow-lg hover:shadow-white/20"
          >
            <UserPlus className="w-4 h-4" />
            <span>Join Community</span>
          </button>
        ) : (
          <Link
            to={`/cos/${community.slug}`}
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-medium rounded-xl border border-purple-500/30 text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 hover:border-purple-500/50 transition-all"
          >
            <span>View Community</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
