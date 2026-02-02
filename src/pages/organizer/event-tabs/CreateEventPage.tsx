import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCommunity } from "@community/hooks";
import { createEventApi } from "@api/events.api";

import { Button } from "@components/ui/Button";
import { Input } from "@components/ui/Input";
import { Select } from "@components/ui/Select";
import { Textarea } from "@components/ui/Textarea";

export default function CreateEventPage() {
  const navigate = useNavigate();
  const { activeMembership } = useCommunity();

  // ✅ ALL HOOKS CALLED UNCONDITIONALLY
  const [form, setForm] = useState({
    title: "",
    description: "",
    start_time: "",
    end_time: "",
    event_type: "other" as "workshop" | "seminar" | "fest" | "other",
    capacity: 0,
    is_paid: false,
    price: "",
    waitlist_enabled: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ SAFE DERIVED VALUE (NO HOOK)
  const communityId = activeMembership?.community ?? null;

  // ✅ CONDITIONAL UI AFTER HOOKS
  if (!communityId) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-gray-400">
        Select a community to create an event.
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload = {
        ...form,
        community_id: communityId!, // ✅ guaranteed number here
        price: form.is_paid ? (form.price === "" ? 0 : Number(form.price)) : 0,
        capacity: Number(form.capacity) || 0,
      };

      const res = await createEventApi(payload);

      navigate(`/app/organizer/events/${res.id}/overview`);
    } catch {
      setError("Failed to create event");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24">
      <h1 className="text-2xl font-bold text-white">Create Event</h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-white/5 border border-white/10 rounded-2xl p-6"
      >
        {/* Basic Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
            Basic Details
          </h3>
          <Input
            required
            placeholder="Event title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              value={form.event_type}
              onChange={(e) =>
                setForm({
                  ...form,
                  event_type: e.target.value as any,
                })
              }
            >
              <option value="other" className="bg-black">
                Other
              </option>
              <option value="workshop" className="bg-black">
                Workshop
              </option>
              <option value="seminar" className="bg-black">
                Seminar
              </option>
              <option value="fest" className="bg-black">
                Fest
              </option>
            </Select>

            <Input
              type="number"
              placeholder="Capacity (0 = unlimited)"
              value={form.capacity}
              onChange={(e) =>
                setForm({ ...form, capacity: parseInt(e.target.value) || 0 })
              }
            />
          </div>

          <Textarea
            placeholder="Description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        {/* Timing */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
            Timing
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="datetime-local"
              required
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
            />

            <Input
              type="datetime-local"
              required
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
            />
          </div>
        </div>

        {/* Ticketing & Settings */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
            Ticketing & Settings
          </h3>

          <div className="flex items-center gap-8">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_paid}
                onChange={(e) =>
                  setForm({ ...form, is_paid: e.target.checked })
                }
                className="w-5 h-5 rounded bg-black/40 border-white/20 checked:bg-purple-500"
              />
              <span className="text-white">Paid Event</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.waitlist_enabled}
                onChange={(e) =>
                  setForm({ ...form, waitlist_enabled: e.target.checked })
                }
                className="w-5 h-5 rounded bg-black/40 border-white/20 checked:bg-purple-500"
              />
              <span className="text-white">Enable Waitlist</span>
            </label>
          </div>

          {form.is_paid && (
            <div className="mt-2 animate-in fade-in slide-in-from-top-2">
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-400 z-10">
                  ₹
                </span>
                <Input
                  type="number"
                  placeholder="Price"
                  className="pl-8"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="text-sm text-red-400 bg-red-400/10 p-3 rounded-lg border border-red-400/20">
            {error}
          </div>
        )}

        <Button
          type="submit"
          isLoading={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 shadow-lg shadow-purple-900/20"
        >
          {loading ? "Creating Event..." : "Create Event"}
        </Button>
      </form>
    </div>
  );
}
