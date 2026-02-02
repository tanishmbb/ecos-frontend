//src/components/ui/PageState.tsx
interface PageStateProps {
  loading: boolean
  error?: string | null
  empty?: boolean
  emptyText?: string
  children: React.ReactNode
}

export default function PageState({
  loading,
  error,
  empty,
  emptyText,
  children,
}: PageStateProps) {
  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-gray-400">
        Loading…
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-red-400">
        {error}
      </div>
    )
  }

  if (empty) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-gray-500">
        {emptyText || "Nothing to show yet"}
      </div>
    )
  }

  return <>{children}</>
}
