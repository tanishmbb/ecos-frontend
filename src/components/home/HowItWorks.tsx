export default function HowItWorks() {
  return (
    <section className="py-24 relative border-t border-white/5 bg-black/50">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1 space-y-8">
            <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
              From registration to{" "}
              <span className="text-purple-400">verification</span>.
            </h2>
            <p className="text-gray-400 text-lg leading-relaxed">
              We've simplified the entire lifecycle of community events. No more
              Google Forms, manual spreadsheets, or fake certificates.
            </p>

            <div className="space-y-6">
              {[
                "Organizer creates an event page",
                "Students register and get a QR ticket",
                "Organizer scans QR at the venue",
                "System issues verified certificate instantly",
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold text-white border border-white/20">
                    {i + 1}
                  </div>
                  <p className="text-gray-300 font-medium">{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 relative">
            <div className="absolute inset-0 bg-purple-500/20 blur-[100px] rounded-full" />
            <div className="relative rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl p-8 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
              {/* Mock Certificate Card */}
              <div className="flex justify-between items-start mb-6">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500" />
                <div className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-bold tracking-wider border border-green-500/30">
                  VERIFIED
                </div>
              </div>
              <div className="space-y-3 mb-6">
                <div className="h-4 w-3/4 rounded bg-white/20 animate-pulse" />
                <div className="h-4 w-1/2 rounded bg-white/10 animate-pulse delay-75" />
              </div>
              <div className="pt-6 border-t border-white/10 flex justify-between items-center text-xs text-gray-500 font-mono">
                <span>ID: 8X92-COS-V2</span>
                <span>Issued: Just now</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
