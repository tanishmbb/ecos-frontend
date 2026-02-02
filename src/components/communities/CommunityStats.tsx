//src/components/communities/CommunityStats.tsx
interface Props {
  members?: number
  events?: number
}

export default function CommunityStats({ members, events }: Props) {
  return (
    <div className="flex gap-3 mt-4 text-xs text-gray-400">
      {typeof members === "number" && (
        <span className="px-3 py-1 rounded bg-white/10">
          {members} members
        </span>
      )}
      {typeof events === "number" && (
        <span className="px-3 py-1 rounded bg-white/10">
          {events} events
        </span>
      )}
    </div>
  )
}
