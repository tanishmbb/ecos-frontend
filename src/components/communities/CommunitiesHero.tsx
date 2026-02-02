//src/components/communities/communitiesHero.tsx
interface Props {
  total: number
}

export default function CommunitiesHero({ total }: Props) {
  return (
    <section className="max-w-6xl mx-auto py-16 text-center">
      <h1 className="text-4xl md:text-5xl font-bold mb-4">
        Explore Communities on COS
      </h1>
      <p className="text-gray-400 max-w-2xl mx-auto">
        Discover learning groups, clubs, and organizations hosting real-world events.
      </p>

      <div className="mt-6 text-sm text-gray-500">
        {total} communities available
      </div>
    </section>
  )
}
