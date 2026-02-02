// src/components/home/Hero.tsx
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <header className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-purple-700/30 blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-blue-600/30 blur-[120px] animate-pulse delay-1000" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-xs font-semibold tracking-wide text-gray-300 uppercase">
            Live Community Operating System
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
          <span className="block text-white mb-2">Discover Communities.</span>
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400">
            Prove Your Impact.
          </span>
        </h1>

        <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-400 mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
          The all-in-one platform to host events, track attendance with secure
          QR codes, and issue verifiable certificates.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
          <Link
            to="/cos"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-black px-8 py-4 text-lg font-bold hover:bg-gray-200 transition transform hover:scale-105 shadow-xl shadow-white/10"
          >
            Explore Communities
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-full border-2 border-white/40 bg-black/30 backdrop-blur-md px-8 py-4 text-lg font-bold text-white hover:bg-black/50 hover:border-white/60 transition"
          >
            Sign In
          </Link>
        </div>

        {/* Social Proof / Stats */}
        <div className="mt-20 pt-10 border-t border-white/5 grid grid-cols-3 gap-8 text-center animate-in fade-in duration-1000 delay-500">
          <div>
            <div className="text-3xl font-bold text-white">50+</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider mt-1">
              Communities
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white">10k+</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider mt-1">
              Events Hosted
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white">100%</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider mt-1">
              Verifiable
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
