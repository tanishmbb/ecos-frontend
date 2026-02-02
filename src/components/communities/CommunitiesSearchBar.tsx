//src/components/communities/CommunitiesSearchBar.tsx
interface Props {
  value: string
  onChange: (v: string) => void
}

export default function CommunitiesSearchBar({ value, onChange }: Props) {
  return (
    <div className="max-w-4xl mx-auto mb-10">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search communities..."
        className="
          w-full px-5 py-3 rounded-xl
          bg-white/5 border border-white/10
          backdrop-blur
          focus:outline-none focus:ring-2 focus:ring-white/20
        "
      />
    </div>
  )
}
