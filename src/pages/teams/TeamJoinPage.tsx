// src/pages/teams/TeamJoinPage.tsx - Enhanced UX

import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Users,
  CheckCircle,
  AlertCircle,
  Loader,
  ArrowRight,
} from "lucide-react";
import { joinTeam } from "@api/teams";

export default function TeamJoinPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleJoin = async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      await joinTeam(token);
      setSuccess(true);
      setTimeout(() => {
        navigate("/app/dashboard");
      }, 2000);
    } catch (err: unknown) {
      const error = err as {
        response?: { data?: { detail?: string; invite_token?: string[] } };
      };
      setError(
        error.response?.data?.detail ||
          error.response?.data?.invite_token?.[0] ||
          "Failed to join team"
      );
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-500/10 border-2 border-green-500/30 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12 text-green-400" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            You're In!
          </h1>
          <p className="text-base sm:text-lg text-gray-300 mb-2 leading-relaxed">
            You've successfully joined the team and been registered for the
            event.
          </p>
          <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-lg w-full">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 backdrop-blur-sm">
          {/* Icon */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-purple-500/10 border border-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400" />
          </div>

          {/* Header */}
          <h1 className="text-2xl sm:text-3xl font-bold text-white text-center mb-3">
            Join Team
          </h1>
          <p className="text-sm sm:text-base text-gray-400 text-center mb-8 leading-relaxed px-2">
            You've been invited to join a team. Click below to accept the
            invitation.
          </p>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 sm:p-5 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-red-400 font-semibold text-sm sm:text-base mb-1">
                  Unable to Join Team
                </p>
                <p className="text-red-300/90 text-sm leading-relaxed">
                  {error}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 sm:space-y-4">
            <button
              onClick={handleJoin}
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3.5 sm:py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 min-h-12"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Joining Team...</span>
                </>
              ) : (
                <>
                  <span>Join Team</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <button
              onClick={() => navigate("/app/dashboard")}
              disabled={loading}
              className="w-full bg-white/5 hover:bg-white/10 text-white font-medium py-3.5 sm:py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-white/10 hover:border-white/20 min-h-12"
            >
              Cancel
            </button>
          </div>

          {/* Info Box */}
          <div className="mt-6 sm:mt-8 p-4 sm:p-5 bg-blue-500/10 border border-blue-500/20 rounded-xl">
            <p className="text-sm sm:text-base text-blue-200 leading-relaxed">
              <strong className="text-blue-100 font-semibold block mb-2">
                What happens next:
              </strong>
              <span className="block space-y-1">
                <span className="flex items-start gap-2">
                  <span className="text-blue-300 mt-1">•</span>
                  <span>You'll be added to the team roster</span>
                </span>
                <span className="flex items-start gap-2">
                  <span className="text-blue-300 mt-1">•</span>
                  <span>You'll be automatically registered for the event</span>
                </span>
                <span className="flex items-start gap-2">
                  <span className="text-blue-300 mt-1">•</span>
                  <span>
                    The team leader will be notified of your participation
                  </span>
                </span>
              </span>
            </p>
          </div>
        </div>

        {/* Help Text */}
        <p className="text-center text-gray-500 text-sm mt-6">
          Questions?{" "}
          <a
            href="/support"
            className="text-purple-400 hover:text-purple-300 transition-colors underline"
          >
            Contact support
          </a>
        </p>
      </div>
    </div>
  );
}
