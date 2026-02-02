import { useEffect } from "react";
import AuthCard from "@components/auth/AuthCard";
import loginHero from "@assets/login_hero.png";

export default function AuthPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-black flex text-white">
      {/* LEFT: Hero Image & Branding */}
      <div className="hidden lg:flex w-1/2 relative bg-gray-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={loginHero}
            alt="Digital Connection"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent" />
        </div>

        <div className="relative z-10 p-12 flex flex-col justify-between h-full">
          <div>
            <div className="h-10 w-10 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-purple-900/40 mb-4">
              C
            </div>
            <h1 className="text-4xl font-bold tracking-tight">E-COS</h1>
            <p className="text-gray-400 mt-2 text-lg">
              Event Community Operating System
            </p>
          </div>

          <div className="space-y-4">
            <blockquote className="text-2xl font-medium leading-relaxed max-w-lg">
              "The ultimate platform for organizing communities and verifiable
              events."
            </blockquote>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-1 h-1 rounded-full bg-white/50" />
              <span>Secure</span>
              <div className="w-1 h-1 rounded-full bg-white/50" />
              <span>Transparent</span>
              <div className="w-1 h-1 rounded-full bg-white/50" />
              <span>Decentralized</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        {/* Mobile Background (Subtle) */}
        <div className="lg:hidden absolute inset-0 z-0">
          <img
            src={loginHero}
            alt=""
            className="w-full h-full object-cover opacity-20 blur-xl"
          />
          <div className="absolute inset-0 bg-black/80" />
        </div>

        <div className="relative z-10 w-full max-w-md">
          <AuthCard />
        </div>
      </div>
    </div>
  );
}
