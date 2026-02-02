// src/pages/setup/ProfileBuilderPage.tsx - Enhanced UX

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, ChevronRight, ChevronLeft, Info } from "lucide-react";
import { updateProfile, type UserProfile } from "@api/profile";

type Step = "academic" | "technical" | "preferences" | "privacy";

export default function ProfileBuilderPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>("academic");
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState<Partial<UserProfile>>({
    skills: [],
    allow_profile_autofill: true,
  });

  const steps: { id: Step; title: string; description: string }[] = [
    {
      id: "academic",
      title: "Academic Info",
      description: "Your educational background",
    },
    {
      id: "technical",
      title: "Technical Profile",
      description: "Skills and experience",
    },
    {
      id: "preferences",
      title: "Event Preferences",
      description: "Make registration faster",
    },
    {
      id: "privacy",
      title: "Privacy Settings",
      description: "Control your data",
    },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  const handleNext = async () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStep(steps[currentStepIndex + 1].id);
    } else {
      // Final step - save and redirect
      setSaving(true);
      try {
        await updateProfile(profile);
        navigate("/app/dashboard");
      } catch (err) {
        console.error(err);
        setSaving(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1].id);
    }
  };

  const handleSkip = () => {
    navigate("/app/dashboard");
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl w-full">
        {/* Progress */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between mb-3">
            {steps.map((step, idx) => (
              <div key={step.id} className="flex items-center flex-1">
                <div
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-sm sm:text-base font-bold transition-all ${
                    idx <= currentStepIndex
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-500/50"
                      : "bg-white/10 text-gray-500"
                  }`}
                >
                  {idx < currentStepIndex ? (
                    <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                  ) : (
                    idx + 1
                  )}
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 sm:mx-3 rounded-full transition-all ${
                      idx < currentStepIndex ? "bg-purple-600" : "bg-white/10"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-sm sm:text-base">
              {steps[currentStepIndex].description}
            </p>
            <p className="text-gray-500 text-xs sm:text-sm">
              Step {currentStepIndex + 1} of {steps.length}
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 backdrop-blur-sm">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
            {steps[currentStepIndex].title}
          </h2>

          {/* Step Content */}
          {currentStep === "academic" && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Institution / University{" "}
                  <span className="text-gray-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={profile.institution || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, institution: e.target.value })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                  placeholder="e.g. MIT, Stanford, IIT Delhi"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Degree / Program
                  </label>
                  <input
                    type="text"
                    value={profile.degree || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, degree: e.target.value })
                    }
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    placeholder="e.g. B.Tech CSE, MBA"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Graduation Year
                  </label>
                  <input
                    type="number"
                    min="1900"
                    max="2100"
                    value={profile.graduation_year || ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        graduation_year: parseInt(e.target.value) || undefined,
                      })
                    }
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    placeholder="2025"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === "technical" && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Skills{" "}
                  <span className="text-gray-500">(Comma-separated)</span>
                </label>
                <input
                  type="text"
                  value={profile.skills?.join(", ") || ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      skills: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                  placeholder="React, Python, Machine Learning, Design"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Separate multiple skills with commas
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Experience Level
                </label>
                <select
                  value={profile.experience_level || ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      experience_level: e.target.value as
                        | "beginner"
                        | "intermediate"
                        | "advanced"
                        | "expert",
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all appearance-none cursor-pointer"
                >
                  <option value="" className="bg-gray-900">
                    Select your level...
                  </option>
                  <option value="beginner" className="bg-gray-900">
                    Beginner - Just starting out
                  </option>
                  <option value="intermediate" className="bg-gray-900">
                    Intermediate - Some experience
                  </option>
                  <option value="advanced" className="bg-gray-900">
                    Advanced - Confident and skilled
                  </option>
                  <option value="expert" className="bg-gray-900">
                    Expert - Professional level
                  </option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={profile.github_url || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, github_url: e.target.value })
                    }
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    placeholder="https://github.com/username"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={profile.linkedin_url || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, linkedin_url: e.target.value })
                    }
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === "preferences" && (
            <div className="space-y-5">
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex gap-3">
                <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-blue-200 font-medium mb-1">
                    Why we ask this
                  </p>
                  <p className="text-sm text-blue-300/80">
                    These preferences will auto-fill when you register for
                    events, saving you time on every registration.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Dietary Preferences
                  </label>
                  <input
                    type="text"
                    value={profile.dietary_preferences || ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        dietary_preferences: e.target.value,
                      })
                    }
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    placeholder="Vegetarian, Vegan, etc."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    T-Shirt Size
                  </label>
                  <select
                    value={profile.tshirt_size || ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        tshirt_size: e.target.value as
                          | "XS"
                          | "S"
                          | "M"
                          | "L"
                          | "XL"
                          | "XXL",
                      })
                    }
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-gray-900">
                      Select size...
                    </option>
                    <option value="XS" className="bg-gray-900">
                      XS
                    </option>
                    <option value="S" className="bg-gray-900">
                      S
                    </option>
                    <option value="M" className="bg-gray-900">
                      M
                    </option>
                    <option value="L" className="bg-gray-900">
                      L
                    </option>
                    <option value="XL" className="bg-gray-900">
                      XL
                    </option>
                    <option value="XXL" className="bg-gray-900">
                      XXL
                    </option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Emergency Contact Name
                </label>
                <input
                  type="text"
                  value={profile.emergency_contact_name || ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      emergency_contact_name: e.target.value,
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Emergency Contact Phone
                </label>
                <input
                  type="tel"
                  value={profile.emergency_contact_phone || ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      emergency_contact_phone: e.target.value,
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>
          )}

          {currentStep === "privacy" && (
            <div className="space-y-6">
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-5 sm:p-6">
                <h3 className="text-lg font-bold text-white mb-3">
                  Profile Auto-Fill
                </h3>
                <p className="text-sm text-gray-300 mb-4 leading-relaxed">
                  When enabled, your profile information will automatically fill
                  event registration forms. You can always review and edit
                  before submitting.
                </p>
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={profile.allow_profile_autofill}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        allow_profile_autofill: e.target.checked,
                      })
                    }
                    className="w-5 h-5 mt-0.5 rounded border-white/20 bg-black/40 text-purple-600 focus:ring-purple-500 focus:ring-offset-0 focus:ring-2 cursor-pointer"
                  />
                  <span className="text-white font-medium group-hover:text-purple-300 transition-colors">
                    Enable profile auto-fill
                  </span>
                </label>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-5">
                <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Info className="w-4 h-4 text-gray-400" />
                  What we store
                </h4>
                <ul className="text-sm text-gray-400 space-y-2 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>
                      Academic info (institution, degree, graduation year)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>
                      Technical profile (skills, experience, portfolio links)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>
                      Event preferences (dietary, t-shirt size, emergency
                      contact)
                    </span>
                  </li>
                </ul>
                <p className="text-xs text-gray-500 mt-4 leading-relaxed">
                  Your data is only shared with event organizers when you
                  register. You can disable auto-fill anytime in settings.
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-8 pt-6 border-t border-white/10">
            <div className="flex items-center gap-3">
              {currentStepIndex > 0 && (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-white/5"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span className="hidden sm:inline">Back</span>
                </button>
              )}
              <button
                onClick={handleSkip}
                className="text-gray-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-white/5"
              >
                Skip for now
              </button>
            </div>
            <button
              onClick={handleNext}
              disabled={saving}
              className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold px-6 py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 min-h-12"
            >
              {saving ? (
                "Saving..."
              ) : currentStepIndex === steps.length - 1 ? (
                "Complete Setup"
              ) : (
                <>
                  Continue
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Help Text */}
        <p className="text-center text-gray-500 text-sm mt-6">
          Need help?{" "}
          <a
            href="/support"
            className="text-purple-400 hover:text-purple-300 transition-colors"
          >
            Contact support
          </a>
        </p>
      </div>
    </div>
  );
}
