// src/components/home/TrustSection.tsx
import { Link } from "react-router-dom";

export default function TrustSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-black to-gray-900">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
          Built for <span className="text-blue-400">Trust</span>
        </h2>
        <p className="text-gray-400 text-lg mb-12">
          Employers and institutions can verify any COS certificate instantly.
          We use cryptographic signatures to ensure authenticity.
        </p>

        <div className="relative p-1 rounded-2xl bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500">
          <div className="rounded-xl bg-black p-8 md:p-12">
            <div className="max-w-md mx-auto space-y-4">
              <h3 className="text-xl font-semibold text-white">
                Try it yourself
              </h3>
              <input
                type="text"
                disabled
                placeholder="Enter Certificate ID (e.g. COS-123)"
                className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-3 text-center text-white placeholder:text-gray-600 cursor-not-allowed"
              />
              <Link
                to="/verify"
                className="block w-full py-3 rounded-lg bg-white text-black font-bold hover:bg-gray-200 transition"
              >
                Go to Verification Page
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
