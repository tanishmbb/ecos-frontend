// src/pages/SettingsPage.tsx

import { useState } from "react";
import { Button } from "@components/ui/Button";
import { Input } from "@components/ui/Input";
import { Textarea } from "@components/ui/Textarea";

import { useNavigate } from "react-router-dom";
import { User, Lock, Save, ArrowLeft, Shield, Bell } from "lucide-react";

import { useAuth } from "@auth/hooks";
import { updateUserApi } from "@auth/api";

type Tab = "profile" | "account" | "organizer";

export default function SettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  const [formData, setFormData] = useState({
    username: user?.username || "",
    bio: user?.bio || "",
    password: "",
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const payload: { username: string; bio: string; password?: string } = {
        username: formData.username,
        bio: formData.bio,
      };
      // Only send password if non-empty
      if (formData.password) {
        payload.password = formData.password;
      }

      await updateUserApi(payload);

      setMessage({ type: "success", text: "Settings updated successfully." });
    } catch (err: unknown) {
      console.error(err);
      setMessage({ type: "error", text: "Failed to update settings." });
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto py-12 px-6 pb-32">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl transition card-theme"
          style={{ color: "var(--text-primary)" }}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-theme-primary">Settings</h1>
          <p className="text-theme-secondary">
            Manage your account and preferences.
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* SIDEBAR TABS */}
        <div className="w-full md:w-64 space-y-2">
          <TabButton
            active={activeTab === "profile"}
            onClick={() => setActiveTab("profile")}
            icon={User}
            label="Public Profile"
          />
          <TabButton
            active={activeTab === "account"}
            onClick={() => setActiveTab("account")}
            icon={Lock}
            label="Account Security"
          />
          {user.role === "organizer" && (
            <TabButton
              active={activeTab === "organizer"}
              onClick={() => setActiveTab("organizer")}
              icon={Shield}
              label="Organizer Settings"
            />
          )}

          <div className="pt-4 mt-4 border-t border-white/10">
            <div className="px-4 py-2 text-xs font-bold text-gray-500 uppercase">
              Notifications
            </div>
            {/* Placeholder for notification settings */}
            <div className="flex items-center justify-between px-4 py-2 text-sm text-gray-400 opacity-50 cursor-not-allowed">
              <span>Email Alerts</span>
              <Bell className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CONTENT AREA */}
        <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-2xl min-h-[500px]">
          {message && (
            <div
              className={`p-4 border-b border-white/5 ${
                message.type === "success"
                  ? "bg-green-500/10 text-green-400"
                  : "bg-red-500/10 text-red-400"
              } flex items-center justify-center font-medium`}
            >
              {message.text}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="divide-y divide-white/5 h-full flex flex-col"
          >
            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="p-8 space-y-8 flex-1">
                <div>
                  <h2 className="text-xl font-bold text-theme-primary mb-1">
                    Public Profile
                  </h2>
                  <p className="text-sm text-theme-muted">
                    How you appear to others in communities.
                  </p>
                </div>

                <div className="flex flex-col gap-6">
                  {/* PHOTO */}
                  <div className="flex items-center gap-6">
                    <div className="h-24 w-24 rounded-full bg-black border border-white/10 flex items-center justify-center text-4xl font-bold text-white overflow-hidden shadow-lg">
                      {user.profile_picture ? (
                        <img
                          src={user.profile_picture}
                          alt={user.username}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        user.username.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <Button
                        type="button"
                        disabled
                        variant="outline"
                        size="sm"
                        className="opacity-50 cursor-not-allowed mb-2"
                      >
                        Change Photo
                      </Button>
                      <p className="text-xs text-gray-500">JPG/PNG, Max 2MB.</p>
                    </div>
                  </div>

                  <Input
                    label="Display Name"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                  />

                  <div className="space-y-2">
                    <Textarea
                      label="Bio"
                      value={formData.bio}
                      onChange={(e) =>
                        setFormData({ ...formData, bio: e.target.value })
                      }
                      className="h-32 resize-none"
                      placeholder="Tell us about yourself..."
                    />
                    <p className="text-xs text-gray-500 text-right">
                      {formData.bio.length}/500
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ACCOUNT TAB */}
            {activeTab === "account" && (
              <div className="p-8 space-y-8 flex-1">
                <div>
                  <h2 className="text-xl font-bold text-theme-primary mb-1">
                    Account Security
                  </h2>
                  <p className="text-sm text-theme-muted">
                    Manage your credentials.
                  </p>
                </div>

                <div className="space-y-6 max-w-md">
                  <div className="space-y-2">
                    <Input
                      label="Email Address"
                      value={user.email}
                      disabled
                      readOnly
                      className="bg-white/5 border-white/5 text-gray-500 cursor-not-allowed"
                    />
                  </div>

                  <Input
                    label="New Password"
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder="Leave blank to keep current"
                  />

                  <div className="p-4 bg-yellow-500/10 text-yellow-500 text-sm rounded-lg border border-yellow-500/20">
                    Changing your password will log you out of other sessions.
                  </div>
                </div>
              </div>
            )}

            {/* ORGANIZER TAB */}
            {activeTab === "organizer" && (
              <div className="p-8 space-y-8 flex-1">
                <div>
                  <h2 className="text-xl font-bold text-theme-primary mb-1">
                    Organizer Settings
                  </h2>
                  <p className="text-sm text-theme-muted">
                    Manage your organizer profile and communities.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-6 bg-purple-500/10 border border-purple-500/20 rounded-xl space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-purple-500/20 rounded-lg">
                        <Shield className="w-8 h-8 text-purple-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">
                          Community Settings
                        </h3>
                        <p className="text-sm text-gray-400">
                          Edit community details, members, and roles.
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={() => navigate("/app/organizer/community")}
                      className="w-full"
                    >
                      Go to Community Settings
                    </Button>
                  </div>

                  <div className="p-6 bg-white/5 border border-white/10 rounded-xl">
                    <h3 className="font-bold text-white mb-2">
                      Organizer Resources
                    </h3>
                    <ul className="list-disc list-inside text-sm text-gray-400 space-y-1">
                      <li>Read the Organizer Handbook</li>
                      <li>Contact Organizer Support</li>
                      <li>API Documentation</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* FOOTER ACTIONS (Visible for Profile/Account tabs where form exists) */}
            {activeTab !== "organizer" && (
              <div className="p-8 flex items-center justify-end gap-4 bg-black/40 mt-auto">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  isLoading={saving}
                  className="px-8 shadow-lg shadow-purple-900/20 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm text-left ${
        active
          ? "bg-purple-600 text-white shadow-lg shadow-purple-900/20"
          : "text-gray-400 hover:text-white hover:bg-white/5"
      }`}
    >
      <Icon
        className={`w-5 h-5 ${active ? "text-white" : "text-gray-500 group-hover:text-white"}`}
      />
      {label}
    </button>
  );
}
