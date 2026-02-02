import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import { Textarea } from "@components/ui/Textarea";
import { useEffect, useState } from "react";

import { useEvent } from "@organizer/context/EventContext";
import {
  getOrganizerAnnouncements,
  createOrganizerAnnouncement,
} from "@api/organizer.api";
import { type OrganizerAnnouncement } from "@models/organizer";

/* ---------------- UI TYPE ---------------- */

interface UIAnnouncement {
  id: number;
  message: string;
  is_important: boolean;
  created_at: string;
  author_name?: string;
}

/* ---------------- COMPONENT ---------------- */

export default function EventAnnouncementsTab() {
  const { event } = useEvent();

  const [announcements, setAnnouncements] = useState<UIAnnouncement[]>([]);
  const [message, setMessage] = useState("");
  const [important, setImportant] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ---------------- LOAD ---------------- */

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    async function loadAnnouncements() {
      try {
        const data: OrganizerAnnouncement[] = await getOrganizerAnnouncements(
          event.id
        );

        if (mounted) {
          const mapped: UIAnnouncement[] = data.map((a) => ({
            id: a.id,
            message: a.body,
            is_important: a.is_important,
            created_at: a.created_at,
            author_name: a.posted_by_username,
          }));

          setAnnouncements(mapped);
        }
      } catch {
        if (mounted) {
          setError("Unable to load announcements.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadAnnouncements();

    return () => {
      mounted = false;
    };
  }, [event.id]);

  /* ---------------- CREATE ---------------- */

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!message.trim()) return;

    setSubmitting(true);

    try {
      const created = await createOrganizerAnnouncement(event.id, {
        title: "Announcement",
        body: message,
        is_important: important,
      });

      const mapped: UIAnnouncement = {
        id: created.id,
        message: created.body,
        is_important: created.is_important,
        created_at: created.created_at,
        author_name: created.posted_by_username,
      };

      setAnnouncements((prev) => [mapped, ...prev]);
      setMessage("");
      setImportant(false);
    } catch {
      alert("Failed to post announcement.");
    } finally {
      setSubmitting(false);
    }
  }

  /* ---------------- STATES ---------------- */

  if (loading) {
    return (
      <div className="flex h-[40vh] items-center justify-center text-gray-400">
        Loading announcements…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[40vh] items-center justify-center text-red-400">
        {error}
      </div>
    );
  }

  /* ---------------- RENDER ---------------- */

  return (
    <div className="space-y-8">
      {/* CREATE */}
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write an announcement for participants…"
            className="min-h-25"
          />

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-gray-300">
              <input
                type="checkbox"
                checked={important}
                onChange={(e) => setImportant(e.target.checked)}
                className="accent-purple-500"
              />
              Mark as important
            </label>

            <Button type="submit" isLoading={submitting} disabled={submitting}>
              Post
            </Button>
          </div>
        </form>
      </Card>

      {/* LIST */}
      {announcements.length === 0 ? (
        <div className="text-center text-gray-400">
          <p>No announcements yet.</p>
          <p className="text-sm text-gray-500 mt-1">
            Use announcements to communicate with registered participants.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <Card
              key={a.id}
              className={`p-4 ${
                a.is_important
                  ? "border-purple-500/40 bg-purple-500/10"
                  : "bg-white/5"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">
                  {new Date(a.created_at).toLocaleString()}
                </span>
                {a.is_important && (
                  <span className="text-xs font-medium text-purple-300">
                    Important
                  </span>
                )}
              </div>

              <p className="text-sm text-white whitespace-pre-wrap">
                {a.message}
              </p>

              {a.author_name && (
                <p className="mt-2 text-xs text-gray-400">— {a.author_name}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
