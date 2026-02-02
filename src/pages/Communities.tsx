// src/pages/Communities.tsx

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { fetchPublicCommunities } from "@api/communities.api";
import type { PublicCommunityListItem } from "@models/community";

export default function CommunitiesPage() {
  const [communities, setCommunities] = useState<PublicCommunityListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchPublicCommunities();
        if (!cancelled) {
          setCommunities(data);
        }
      } catch {
        if (!cancelled) {
          setError("Failed to load communities. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCommunities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return communities;

    return communities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [communities, search]);

  return (
    <div className="min-h-screen bg-theme-primary text-theme-primary p-6 md:p-12 pb-24 pt-28 md:pt-40">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-theme-primary pb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2 text-theme-primary">
              Explore Communities
            </h1>
            <p className="text-theme-muted">
              Discover clubs, organizations, and tech groups.
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Search communities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-theme-card border border-theme-primary rounded-xl px-5 py-3 pl-12 text-theme-primary focus:outline-none focus:border-purple-500 transition shadow-lg shadow-black/20"
            />
            <svg
              className="w-5 h-5 text-theme-muted absolute left-4 top-1/2 -translate-y-1/2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-2xl bg-white/5 animate-pulse border border-white/5"
              />
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="py-20 text-center rounded-2xl border border-red-500/20 bg-red-500/5">
            <h3 className="text-red-400 font-semibold mb-2">Network Error</h3>
            <p className="text-gray-500">{error}</p>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && filteredCommunities.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-gray-500 text-lg">
              No communities found matching "{search}"
            </p>
            <button
              onClick={() => setSearch("")}
              className="mt-4 text-purple-400 hover:text-purple-300 font-medium hover:underline underline-offset-4"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* GRID */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCommunities.map((c) => (
              <Link
                key={c.id}
                to={`/cos/${c.slug}`}
                className="group relative flex flex-col card-theme rounded-2xl overflow-hidden hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-900/10 transition-all duration-300"
              >
                <div className="h-32 bg-gradient-to-r from-gray-900 to-black group-hover:from-purple-900/20 group-hover:to-black transition-all relative">
                  <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                </div>

                <div className="p-6 flex-1 flex flex-col relative">
                  <div className="-mt-12 mb-4">
                    <div className="h-16 w-16 rounded-xl bg-black border-4 border-black overflow-hidden shadow-lg">
                      {c.logo_url ? (
                        <img
                          src={c.logo_url}
                          alt={c.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-purple-600 flex items-center justify-center text-xl font-bold">
                          {c.name.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold mb-2 group-hover:text-purple-400 text-theme-primary transition-colors">
                    {c.name}
                  </h3>

                  <p className="text-theme-muted text-sm line-clamp-2 mb-6 flex-1">
                    {c.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-theme-primary">
                    <span className="text-xs text-theme-muted font-medium px-2 py-1 rounded bg-theme-secondary">
                      {c.member_count} Members
                    </span>
                    <span className="text-sm font-semibold text-purple-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      Visit <span className="text-lg">→</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
