import { useState } from "react";
import { Dialog } from "@headlessui/react";
import { Button } from "@components/ui/Button";
import { Textarea } from "@components/ui/Textarea";
import { Input } from "@components/ui/Input";
import { applyForMembership } from "@api/communities.api";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  communityId: number;
}

export function MembershipApplicationModal({
  isOpen,
  onClose,
  communityId,
}: Props) {
  const [intent, setIntent] = useState("");
  const [skillsRaw, setSkillsRaw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const skills = skillsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await applyForMembership(communityId, {
        intent,
        skills,
      });
      setSuccess(true);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      console.error(err);
      setError(error.response?.data?.error || "Failed to submit application");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-gray-100">
          <Dialog.Title className="text-xl font-bold mb-4">
            Apply for Membership
          </Dialog.Title>

          {success ? (
            <div className="text-center py-6">
              <div className="text-green-600 text-lg mb-2">
                Application Submitted!
              </div>
              <p className="text-gray-500 mb-6">
                The community organizers will review your request.
              </p>
              <Button onClick={onClose} className="w-full">
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Why do you want to join as a full member?
                </label>
                <Textarea
                  value={intent}
                  onChange={(e) => setIntent(e.target.value)}
                  placeholder="I want to contribute by..."
                  required
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Skills (comma separated)
                </label>
                <Input
                  value={skillsRaw}
                  onChange={(e) => setSkillsRaw(e.target.value)}
                  placeholder="Design, Coding, Event Planning..."
                  required
                />
              </div>

              {error && <div className="text-red-600 text-sm">{error}</div>}

              <div className="flex gap-3 justify-end mt-6">
                <Button variant="outline" onClick={onClose} type="button">
                  Cancel
                </Button>
                <Button type="submit" isLoading={loading} disabled={!intent}>
                  Submit Application
                </Button>
              </div>
            </form>
          )}
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
