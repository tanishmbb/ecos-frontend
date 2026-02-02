import { Card } from "@components/ui/Card";
import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useCommunity } from "@community/hooks";
import { http as api } from "@services/http";

interface TrendPoint {
  date: string;
  count: number;
}

export default function OrganizerAnalyticsPage() {
  const { activeMembership } = useCommunity();
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeMembership) return;

    async function loadTrends() {
      setLoading(true);
      try {
        const res = await api.get<TrendPoint[]>(
          "/events/organizer/analytics/trends/",
          {
            params: { community_id: activeMembership?.community },
          }
        );
        setTrends(res.data);
      } catch (err) {
        console.error("Failed to load trends", err);
      } finally {
        setLoading(false);
      }
    }

    loadTrends();
  }, [activeMembership]);

  if (!activeMembership) return null;

  return (
    <div className="space-y-8 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-3xl font-bold text-white mb-2">Analytics</h1>
        <p className="text-gray-400">
          Insights for {activeMembership.community_name}
        </p>
      </header>

      {/* TRENDS CHART */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <svg
            className="w-5 h-5 text-purple-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
          Registration Trends (Last 30 Days)
        </h2>

        <div className="h-100 w-full">
          {loading ? (
            <div className="h-full flex items-center justify-center text-gray-500">
              Loading chart...
            </div>
          ) : trends.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.1)"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#6b7280"
                  tick={{ fill: "#9ca3af" }}
                  tickLine={false}
                />
                <YAxis
                  stroke="#6b7280"
                  tick={{ fill: "#9ca3af" }}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                  }}
                  itemStyle={{ color: "#fff" }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorCount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 border border-dashed border-white/10 rounded-xl">
              <p>No registration data available for this period.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
