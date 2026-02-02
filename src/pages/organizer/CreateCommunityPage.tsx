import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCommunity } from "@api/communities.api";
import { useCommunity } from "@community/hooks";
import { Input } from "@components/ui/Input";
import { Textarea } from "@components/ui/Textarea";
import { Button } from "@components/ui/Button";

export default function CreateCommunityPage() {
  const navigate = useNavigate();
  const { loadCommunities } = useCommunity();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    primary_color: "#7c3aed", // Default purple
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await createCommunity(form);
      // Reload memberships so the new community appears in the switcher
      await loadCommunities();
      // Navigate to the new community's dashboard
      navigate("/app/organizer");
    } catch (err: unknown) {
      console.error(err);
      const errorResponse = (
        err as { response?: { data?: { detail?: string } } }
      )?.response?.data;
      setError(
        errorResponse?.detail ||
          "Failed to create community. Try a different slug."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-theme-primary mb-2">
          Create a Community
        </h1>
        <p className="text-theme-muted">
          Start a new club, organization, or student group. You will be the
          owner.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <Input
            label="Community Name"
            required
            className="w-full bg-theme-card border border-theme-primary rounded-xl px-4 py-3 text-theme-primary focus:outline-none focus:border-purple-500 transition"
            placeholder="e.g. Coding Club"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <div>
            <Input
              label="Slug (URL Identifier)"
              required
              className="w-full bg-theme-card border border-theme-primary rounded-xl px-4 py-3 text-theme-primary focus:outline-none focus:border-purple-500 transition"
              placeholder="e.g. coding-club"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
            <p className="text-xs text-theme-muted mt-1">
              Will be accessed at cos.com/cos/{form.slug || "..."}
            </p>
          </div>

          <Textarea
            label="Description"
            required
            rows={4}
            className="w-full bg-theme-card border border-theme-primary rounded-xl px-4 py-3 text-theme-primary focus:outline-none focus:border-purple-500 transition resize-none"
            placeholder="What is this community about?"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium text-theme-secondary mb-1">
              Brand Color
            </label>
            <div className="flex items-center gap-4">
              <input
                type="color"
                className="h-10 w-20 bg-transparent border-none cursor-pointer"
                value={form.primary_color}
                onChange={(e) =>
                  setForm({ ...form, primary_color: e.target.value })
                }
              />
              <div className="text-theme-muted text-sm">
                {form.primary_color}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button
            type="submit"
            isLoading={loading}
            className="bg-theme-inverse text-theme-inverse"
          >
            Create Community
          </Button>
        </div>
      </form>
    </div>
  );
}
