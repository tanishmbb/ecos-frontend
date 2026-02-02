import { useEffect, useState } from "react";
import { fetchMyCertificates } from "@api/dashboard.api";
import type { Certificate } from "@models/certificate";

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchMyCertificates();
        if (!cancelled) setCertificates(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-gray-400">
        Loading certificates…
      </div>
    );
  }

  if (certificates.length === 0) {
    return (
      <div className="flex justify-center py-20 text-gray-400">
        No certificates yet.
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {certificates.map((cert) => (
        <div key={cert.id} className="card-theme rounded-xl p-6">
          <h3 className="text-lg font-semibold text-theme-primary">
            {cert.event}
          </h3>

          <p className="text-xs text-theme-muted mt-2">
            Issued {new Date(cert.issued_at).toLocaleDateString()}
          </p>

          <div className="mt-4 flex gap-4">
            <a
              href={`/verify/${cert.event_id}/${cert.cert_token}`}
              target="_blank"
              rel="noreferrer"
              className="text-purple-400 underline"
            >
              Verify
            </a>

            {cert.pdf_url && (
              <a
                href={cert.pdf_url}
                target="_blank"
                rel="noreferrer"
                className="text-green-400 underline"
              >
                View Certificate
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
