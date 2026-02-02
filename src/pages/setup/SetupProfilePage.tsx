import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@auth/hooks";
import { updateUserApi } from "@auth/api";

export default function SetupProfilePage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [bio, setBio] = useState(user?.bio || "");
  const [interests, setInterests] = useState(user?.interests || "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Update Profile
      await updateUserApi({
        bio,
        interests,
        is_onboarded: true,
      });

      // 2. Update Local State
      if (user) {
        // Optimistically update the user state
        setUser({ ...user, bio, interests, is_onboarded: true });
      }

      // 3. Redirect
      navigate("/app/dashboard");
    } catch (error) {
      console.error("Setup failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#111] border border-white/10 rounded-2xl p-8 space-y-6 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full mx-auto flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {user?.username?.[0]?.toUpperCase() || "U"}
          </div>
          <h1 className="text-2xl font-bold text-white">
            Welcome, {user?.username}!
          </h1>
          <p className="text-gray-400 text-sm">
            Let's set up your profile to personalize your experience.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Bio
            </label>
            <textarea
              required
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition min-h-25"
              placeholder="Tell us a bit about yourself..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Interests (Comma separated)
            </label>
            <input
              type="text"
              required
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition"
              placeholder="e.g. Coding, Music, Art"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-xl transition shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </div>
  );
}
