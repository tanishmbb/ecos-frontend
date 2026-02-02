// src/components/home/Features.tsx
export default function Features() {
  const features = [
    {
      icon: "🌐",
      title: "Discover",
      desc: "Find tech clubs, hackathons, and study groups that match your interests.",
      color: "from-purple-500/20 to-purple-500/5",
      border: "hover:border-purple-500/50",
    },
    {
      icon: "🎟️",
      title: "Register",
      desc: "One-click RSVP for events. Get instant email confirmations and tickets.",
      color: "from-blue-500/20 to-blue-500/5",
      border: "hover:border-blue-500/50",
    },
    {
      icon: "📱",
      title: "Check-in",
      desc: "Flash your unique QR code at the venue for secure, touchless attendance.",
      color: "from-cyan-500/20 to-cyan-500/5",
      border: "hover:border-cyan-500/50",
    },
    {
      icon: "🎓",
      title: "Certify",
      desc: "Automatically receive blockchain-verifiable certificates after attending.",
      color: "from-green-500/20 to-green-500/5",
      border: "hover:border-green-500/50",
    },
  ];

  return (
    <section className="py-24 relative bg-black">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Everything you need.
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            A complete ecosystem for community builders and learners.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div
              key={i}
              className={`rounded-3xl border border-white/10 bg-gradient-to-br ${f.color} p-8 backdrop-blur-xl transition-all duration-300 ${f.border} hover:-translate-y-1 hover:shadow-xl`}
            >
              <div className="text-4xl mb-6">{f.icon}</div>
              <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
              <p className="text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
