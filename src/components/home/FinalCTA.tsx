// src/components/home/FinalCTA.tsx
import { Link } from "react-router-dom";

export default function FinalCTA() {
  return (
    <section className="py-32 relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/40 to-blue-900/40" />

      <div className="relative z-10 text-center px-6">
        <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
          Ready to join?
        </h2>
        <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
          Start your journey with thousands of other learners and builders on
          COS.
        </p>
        <Link
          to="/cos"
          className="inline-block px-10 py-4 rounded-full bg-white text-black text-xl font-bold hover:scale-105 transition-transform shadow-2xl shadow-white/20"
        >
          Explore Now
        </Link>
      </div>
    </section>
  );
}
