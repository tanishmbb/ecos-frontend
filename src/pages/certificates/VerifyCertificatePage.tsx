import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Search, AlertCircle, CheckCircle } from "lucide-react";

import { verifyCertificate } from "@api/certificates.api";
import type { CertificateVerifyResponse } from "@models/certificate";

export default function VerifyCertificatePage() {
  const params = useParams<{
    eventId?: string;
    token?: string;
  }>();
  const navigate = useNavigate();

  const [data, setData] = useState<CertificateVerifyResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [inputEventId, setInputEventId] = useState("");
  const [inputToken, setInputToken] = useState("");

  // Check if we have params for auto-verification
  const hasParams = params.eventId && params.token;

  useEffect(() => {
    if (hasParams) {
      handleVerify(Number(params.eventId), params.token!);
    }
  }, [params.eventId, params.token]);

  const handleVerify = async (eventId: number, token: string) => {
    if (isNaN(eventId) || !token) {
      setError(true);
      return;
    }

    setLoading(true);
    setError(false);
    try {
      const res = await verifyCertificate(eventId, token);
      setData(res);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const onManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputEventId || !inputToken) return;
    // Update URL to reflect verification attempt, which also triggers the effect if we wanted,
    // but here we can just call verify directly or navigate.
    // Navigating is better to generate a shareable URL.
    navigate(`/verify/${inputEventId}/${inputToken}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-gray-400 gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
        Verifying certificate...
      </div>
    );
  }

  // SHOW RESULT
  if (data?.valid) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 max-w-lg w-full text-white shadow-2xl shadow-purple-900/10">
          <div className="flex items-center gap-3 mb-6 text-green-400">
            <CheckCircle className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Verified Certificate</h1>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <p className="text-sm text-gray-400 mb-1">Issued To</p>
              <p className="font-semibold text-lg">{data.user}</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <p className="text-sm text-gray-400 mb-1">Event</p>
              <p className="font-semibold text-lg">{data.event}</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <p className="text-sm text-gray-400 mb-1">Issued Date</p>
              <p className="font-semibold text-lg">
                {new Date(data.issued_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {data.pdf_url && (
            <a
              href={data.pdf_url}
              target="_blank"
              rel="noreferrer"
              className="mt-8 block w-full text-center py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-colors"
            >
              View Certificate PDF
            </a>
          )}

          <Link
            to="/verify"
            onClick={() => setData(null)}
            className="block mt-4 text-center text-gray-500 hover:text-white text-sm"
          >
            Verify another
          </Link>
        </div>
      </div>
    );
  }

  // SHOW ERROR
  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="bg-white/5 border border-red-500/20 rounded-2xl p-8 max-w-md w-full text-white text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Verification Failed</h1>
          <p className="text-gray-400 mb-6">
            We could not find a valid certificate with the provided details.
          </p>

          <div className="flex gap-3 justify-center">
            <Link
              to="/verify"
              onClick={() => setError(false)}
              className="px-6 py-2 rounded-lg bg-white/10 hover:bg-white/20 font-medium transition-colors"
            >
              Try Again
            </Link>
            <Link
              to="/"
              className="px-6 py-2 rounded-lg bg-transparent text-gray-400 hover:text-white font-medium transition-colors"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // DEFAULT: SHOW FORM
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[128px] pointer-events-none" />

      <div className="relative bg-white/5 border border-white/10 rounded-2xl p-8 max-w-md w-full backdrop-blur-xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-tr from-purple-500 to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/20">
            <Search className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Verify Certificate
          </h1>
          <p className="text-gray-400 text-sm">
            Enter the Event ID and Certificate Token to verify authenticity.
          </p>
        </div>

        <form onSubmit={onManualSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">
              Event ID
            </label>
            <input
              type="text" // Keep as text to avoid scrolling numbers
              inputMode="numeric"
              pattern="[0-9]*"
              value={inputEventId}
              onChange={(e) => setInputEventId(e.target.value)}
              placeholder="e.g. 123"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">
              Certificate Token
            </label>
            <input
              type="text"
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              placeholder="e.g. abc-123-xyz"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all font-mono"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-gray-200 transition-all hover:scale-[1.02] active:scale-[0.98] mt-2 shadow-xl shadow-white/5"
          >
            Verify Certificate
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
