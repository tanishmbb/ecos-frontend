import { useEffect, useState } from "react";
import { useCommunity } from "@community/hooks";
import { fetchCommunityDetails, updateCommunity } from "@api/communities.api";

import { Button } from "@components/ui/Button";
import { Input } from "@components/ui/Input";
import { Textarea } from "@components/ui/Textarea";

export default function CommunitySettingsPage() {
  const { activeMembership, loadCommunities } = useCommunity();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    primary_color: "#7e22ce", // default purple-700
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeMembership) return;

    // Load fresh details (in case activeMembership is stale or lacks full fields)
    async function load() {
      try {
        const data = await fetchCommunityDetails(activeMembership!.community);
        setFormData({
          name: data.name || "",
          description: data.description || "",
          primary_color: data.primary_color || "#7e22ce",
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load community details.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeMembership]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMembership) return;

    setSaving(true);
    setError(null);

    try {
      await updateCommunity(activeMembership.community, formData);
      await loadCommunities(); // Update global context
      alert("Community settings updated!");
    } catch (err) {
      console.error(err);
      setError("Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  if (!activeMembership)
    return <div className="p-8 text-gray-400">Select a community first.</div>;
  if (loading)
    return <div className="p-8 text-gray-400">Loading settings...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Community Settings</h1>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
        {error && (
          <div className="mb-4 p-4 bg-red-500/10 text-red-400 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Community Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className="h-32"
          />

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Accent Color
            </label>
            <div className="flex items-center gap-4">
              <input
                type="color"
                value={formData.primary_color}
                onChange={(e) =>
                  setFormData({ ...formData, primary_color: e.target.value })
                }
                className="h-12 w-24 bg-transparent border-none cursor-pointer"
              />
              <span className="text-gray-400">{formData.primary_color}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <Button type="submit" size="lg" isLoading={saving} className="px-8">
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
