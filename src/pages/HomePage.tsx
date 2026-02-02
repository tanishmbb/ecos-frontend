//src/pages/HomePage.tsx

import Hero from "@components/home/Hero";
import Features from "@components/home/Features";
import HowItWorks from "@components/home/HowItWorks";
import TrustSection from "@components/home/TrustSection";
import OrganizerTeaser from "@components/home/OrganizerTeaser";
import FinalCTA from "@components/home/FinalCTA";
import Footer from "@components/home/Footer";

export default function HomePage() {
  return (
    <>
      <main className="flex-1 w-full">
        <Hero />
        <Features />
        <HowItWorks />
        <TrustSection />
        <OrganizerTeaser />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
