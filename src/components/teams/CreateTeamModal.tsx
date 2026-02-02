// src/components/teams/CreateTeamModal.tsx - Enhanced UX

import { useState } from "react";
import { X, Copy, CheckCircle, Users, Loader } from "lucide-react";
import { createTeam, type CreateTeamPayload } from "@api/teams";

interface Props {
  eventId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateTeamModal({
  eventId,
  onClose,
  onSuccess,
}: Props) {
  const [formData, setFormData] = useState<CreateTeamPayload>({
    event: eventId,
    name: "",
    description: "",
    max_size: 4,
    skills_needed: [],
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdTeam, setCreatedTeam] = useState<{
    name: string;
    max_size: number;
    invite_url: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const team = await createTeam(formData);
      setCreatedTeam(team);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      setError(error.response?.data?.detail || "Failed to create team");
      setSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    if (createdTeam) {
      const fullUrl = `${window.location.origin}${createdTeam.invite_url}`;
      navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDone = () => {
    onSuccess();
    onClose();
  };

  // Success State
  if (createdTeam) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div className="bg-[#111] border border-white/10 rounded-2xl w-full max-w-md p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-500/10 border-2 border-green-500/30 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12 text-green-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              Team Created!
            </h2>
            <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
              Share this invite link with your teammates
            </p>
          </div>

          {/* Invite Link */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-5 mb-4">
            <p className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide">
              Invite Link
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <code className="flex-1 text-sm text-purple-400 bg-black/40 border border-white/10 px-3 py-2.5 rounded-lg overflow-x-auto whitespace-nowrap">
                {window.location.origin}
                {createdTeam.invite_url}
              </code>
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold px-4 py-2.5 rounded-lg transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 min-h-11"
              >
                {copied ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Team Info */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 sm:p-5 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-blue-300" />
              </div>
              <div className="flex-1">
                <p className="text-sm sm:text-base text-blue-200 leading-relaxed">
                  <strong className="text-blue-100 font-semibold block mb-1.5">
                    Team: {createdTeam.name}
                  </strong>
                  <span className="block text-sm">
                    • Max size:{" "}
                    <span className="font-medium">
                      {createdTeam.max_size} members
                    </span>
                  </span>
                  <span className="block text-sm">
                    • You've been added as{" "}
                    <span className="font-medium">team leader</span>
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Done Button */}
          <button
            onClick={handleDone}
            className="w-full bg-white hover:bg-gray-100 text-black font-bold py-3.5 sm:py-4 rounded-xl transition-all shadow-lg min-h-12"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  // Create Team Form
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111] border border-white/10 rounded-2xl w-full max-w-lg p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 text-gray-400 hover:text-white hover:bg-white/5 p-2 rounded-lg transition-all"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6 sm:mb-8 pr-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            Create Team
          </h2>
          <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
            Form a team to collaborate on this event
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-red-400 font-medium text-sm">{error}</p>
            </div>
          )}

          {/* Team Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Team Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
              placeholder="e.g. Code Ninjas, AI Innovators"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description{" "}
              <span className="text-gray-500 text-xs">(Optional)</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all resize-none"
              placeholder="What's your team about?"
              rows={3}
            />
          </div>

          {/* Max Team Size */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Max Team Size
            </label>
            <input
              type="number"
              min="2"
              max="10"
              value={formData.max_size}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  max_size: parseInt(e.target.value) || 2,
                })
              }
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
            />
            <p className="text-xs text-gray-500 mt-2">
              Choose between 2-10 members
            </p>
          </div>

          {/* Skills Needed */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Skills Needed{" "}
              <span className="text-gray-500 text-xs">(Comma-separated)</span>
            </label>
            <input
              type="text"
              value={formData.skills_needed?.join(", ")}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  skills_needed: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
              placeholder="React, Python, Design, etc."
            />
            <p className="text-xs text-gray-500 mt-2">
              Separate multiple skills with commas
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3.5 sm:py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 flex items-center justify-center gap-2 min-h-12"
          >
            {submitting ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Creating Team...</span>
              </>
            ) : (
              <span>Create Team</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
