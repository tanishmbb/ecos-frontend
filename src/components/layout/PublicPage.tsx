// src/components/layout/PublicPage.tsx
import { type ReactNode } from "react"

import Footer from "@components/home/Footer"

interface Props {
  children: ReactNode
}

export default function PublicPage({ children }: Props) {
  return (
    <>
      <main className="min-h-screen bg-black text-white pt-24 px-4">
        {children}
      </main>
      <Footer />
    </>
  )
}
