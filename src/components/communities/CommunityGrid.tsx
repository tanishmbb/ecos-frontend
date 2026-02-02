//src/components/communities/CommunityGrid.tsx
import type { Community } from "@models/community"
import CommunityCard from "./CommunityCard"

interface Props {
  loading: boolean
  communities: Community[]
  isAuthenticated: boolean
  myCommunities: Community[]
  onJoin: (id: number) => Promise<void>
}

export default function CommunityGrid({
  loading,
  communities,
  isAuthenticated,
  myCommunities,
  onJoin,
}: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="h-48 rounded-xl bg-white/5 animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (communities.length === 0) {
    return (
      <p className="text-center text-gray-400 mt-20">
        No communities found.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {communities.map((community) => {
        const isMember = myCommunities.some(
          (c) => c.id === community.id
        )

        return (
          <CommunityCard
            key={community.id}
            community={community}
            isAuthenticated={isAuthenticated}
            isMember={isMember}
            onJoin={onJoin}
          />
        )
      })}
    </div>
  )
}
