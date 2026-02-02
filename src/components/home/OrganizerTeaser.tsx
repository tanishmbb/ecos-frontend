// src/components/home/OrganizerTeaser.tsx
import { Link } from "react-router-dom"

export default function OrganizerTeaser() {
  return (
    <section className="py-24 bg-black border-t border-white/5">
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-3xl bg-white/5 border border-white/10 p-8 md:p-16 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="max-w-xl">
             <h2 className="text-3xl font-bold text-white mb-4">Are you a Community Lead?</h2>
             <p className="text-gray-400 text-lg mb-8">
               Get powerful tools to manage your events, track analytics, and grow your member base. Free for student communities.
             </p>
             <ul className="grid grid-cols-2 gap-4 mb-8">
               {['Real-time Analytics', 'Custom Branding', 'Export Data', 'Member Roles'].map(item => (
                 <li key={item} className="flex items-center gap-2 text-sm text-gray-300">
                   <span className="text-green-400">✓</span> {item}
                 </li>
               ))}
             </ul>
             <Link to="/login" className="inline-block px-6 py-3 rounded-lg bg-purple-600 text-white font-bold hover:bg-purple-500 transition">
               Create Organizer Account
             </Link>
          </div>

          <div className="text-9xl opacity-20 filter grayscale">
            🚀
          </div>
        </div>
      </div>
    </section>
  )
}
