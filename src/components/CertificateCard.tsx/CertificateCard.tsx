//  src/components/CertificateCard.tsx
import { Link } from "react-router-dom"

interface Certificate {
  id: number
  issued_at: string
  pdf_url?: string | null
  event: {
    id: number
    title: string
  }
}

export default function CertificateCard({
  certificate,
}: {
  certificate: Certificate
}) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-6 flex flex-col justify-between">
      <div>
        <h3 className="font-semibold mb-1">
          {certificate.event.title}
        </h3>

        <p className="text-sm text-gray-400 mb-4">
          Issued on{" "}
          {new Date(
            certificate.issued_at
          ).toLocaleDateString()}
        </p>
      </div>

      <div className="flex gap-3">
        {certificate.pdf_url && (
          <a
            href={certificate.pdf_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium hover:opacity-90 transition"
          >
            Download PDF
          </a>
        )}

        <Link
          to={`/verify/${certificate.event.id}/${certificate.id}`}
          className="px-4 py-2 rounded-lg border border-white/20 text-sm hover:border-white/40 transition"
        >
          Verify
        </Link>
      </div>
    </div>
  )
}
