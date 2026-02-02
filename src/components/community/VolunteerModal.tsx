import { useState } from "react";
import { Dialog } from "@headlessui/react";
import { Button } from "@components/ui/Button";
import { Textarea } from "@components/ui/Textarea";
import { volunteerForEvent } from "@api/events.api";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  eventId: number;
}

export function VolunteerModal({ isOpen, onClose, eventId }: Props) {
  const [role, setRole] = useState("General Help");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await volunteerForEvent(eventId, { role, notes: note });
      setSuccess(true);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      console.error(err);
      setError(error.response?.data?.error || "Failed to submit request");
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
            Volunteer for Event
          </Dialog.Title>

          {success ? (
            <div className="text-center py-6">
              <div className="text-green-600 text-lg mb-2">Request Sent!</div>
              <p className="text-gray-500 mb-6">
                The organizers will review your offer.
              </p>
              <Button onClick={onClose} className="w-full">
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  How can you help?
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="block w-full rounded-xl border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500"
                >
                  <option>General Help</option>
                  <option>Setup / Cleanup</option>
                  <option>Registration Desk</option>
                  <option>Photography</option>
                  <option>Technical Support</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Note (Optional)
                </label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="I have experience with..."
                  rows={3}
                />
              </div>

              {error && <div className="text-red-600 text-sm">{error}</div>}

              <div className="flex gap-3 justify-end mt-6">
                <Button variant="outline" onClick={onClose} type="button">
                  Cancel
                </Button>
                <Button type="submit" isLoading={loading}>
                  Send Request
                </Button>
              </div>
            </form>
          )}
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
