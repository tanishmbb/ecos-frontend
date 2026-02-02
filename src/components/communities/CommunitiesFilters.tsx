//src/components/communities/CommunitiesFilters.tsx
interface Props {
  sort: string
  setSort: (v: string) => void
  onlyWithEvents: boolean
  setOnlyWithEvents: (v: boolean) => void
}

export default function CommunitiesFilters({
  sort,
  setSort,
  onlyWithEvents,
  setOnlyWithEvents,
}: Props) {
  return (
    <div className="max-w-6xl mx-auto mb-8 flex flex-wrap gap-4 items-center justify-between">
      <div className="flex gap-3 items-center">
        <label className="flex items-center gap-2 text-sm text-gray-400">
          <input
            type="checkbox"
            checked={onlyWithEvents}
            onChange={(e) => setOnlyWithEvents(e.target.checked)}
          />
          Has events
        </label>
      </div>

      <select
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        className="bg-white/5 border border-white/10 rounded px-3 py-2 text-sm"
      >
        <option value="name">Sort: A–Z</option>
        <option value="newest">Newest</option>
      </select>
    </div>
  )
}
