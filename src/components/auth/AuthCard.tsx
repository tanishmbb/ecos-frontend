// src/components/auth/AuthCard.tsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@auth/hooks";
import { AxiosError } from "axios";
import { Input } from "@components/ui/Input";

export default function AuthCard() {
  const navigate = useNavigate();
  const { login, signup, googleLogin } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    // role removed
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
      };

      if (isLogin) {
        await login(payload);
        navigate("/app/dashboard");
      } else {
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords do not match");
        }

        await signup({
          ...payload,
          username: formData.username,
        });

        // Auto-login after signup
        await login(payload);
        navigate("/app/dashboard");
      }
    } catch (err: unknown) {
      // ... error handling (unchanged) ...
      console.error(err);

      if (err instanceof AxiosError && err.response?.data) {
        console.log("Signup Error Data:", err.response.data);
        type AuthErrorResponse = {
          error?: string;
          detail?: string;
          [key: string]: string | string[] | undefined;
        };
        const data = err.response.data as AuthErrorResponse;
        if (data.error) {
          setError(data.error);
        } else if (data.detail) {
          setError(data.detail);
        } else {
          // Handle django field errors
          const firstError = Object.keys(data)[0];
          if (firstError && data[firstError]) {
            const fieldError = data[firstError];
            const msgs = Array.isArray(fieldError)
              ? fieldError.join(" ")
              : typeof fieldError === "string"
                ? fieldError
                : String(fieldError);
            setError(`${firstError}: ${msgs}`);
          } else {
            setError("Authentication failed.");
          }
        }
        // DEV DEBUG:
        setError((prev) => prev + " | DEBUG: " + JSON.stringify(data));
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-bold text-white mb-3 tracking-tight">
          {isLogin ? "Welcome back" : "Create account"}
        </h2>
        <p className="text-gray-400">
          {isLogin
            ? "Enter your details to access your space."
            : "Join COS to discover communities."}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center animate-in shake">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* SIGNUP FIELDS */}
        {!isLogin && (
          <div className="space-y-4 animate-in slide-in-from-top-2">
            <Input
              label="Username"
              placeholder="tech_wizard"
              value={formData.username}
              onChange={(e) => {
                const val = e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9_]/g, "_");
                setFormData({ ...formData, username: val });
              }}
              className="bg-white/5 focus:bg-white/10 border-white/10"
            />
          </div>
        )}

        <Input
          label="Email address"
          type="email"
          required
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="bg-white/5 focus:bg-white/10 border-white/10"
        />

        <Input
          label="Password"
          type="password"
          required
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
          className="bg-white/5 focus:bg-white/10 border-white/10"
        />

        {!isLogin && (
          <div className="animate-in slide-in-from-top-2">
            <Input
              label="Confirm Password"
              type="password"
              required
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, confirmPassword: e.target.value })
              }
              className="bg-white/5 focus:bg-white/10 border-white/10"
            />
          </div>
        )}

        {/* Dynamic Button Text */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 text-base font-bold mt-6 rounded-xl shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: "#fff", color: "#000" }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Processing...
            </span>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-600/50"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-black text-gray-500">Or continue with</span>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={async () => {
            try {
              await googleLogin();
            } catch (err: unknown) {
              console.error("Google Login Error", err);
              setError("Google Login Failed");
            }
          }}
          className="flex items-center gap-3 px-6 py-3 bg-white text-black font-medium rounded-xl hover:bg-gray-100 transition-all"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continue with Google
        </button>
      </div>

      <div className="mt-8 text-center">
        <p className="text-gray-500 text-sm">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setFormData({
                email: "",
                password: "",
                confirmPassword: "",
                username: "",
              });
            }}
            className="ml-2 text-white font-semibold hover:text-purple-400 transition-colors"
          >
            {isLogin ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
}
