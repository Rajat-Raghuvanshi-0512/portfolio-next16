import { ReactLenis } from "lenis/react";
import {
  Hero,
  About,
  Projects,
  Navbar,
  CustomCursor,
  WorkExperience,
  Testimonials,
  Contact,
  RajatAssistant,
  ScrollTelemetryRail,
} from "@/components";
import { Toaster } from "@/components/ui/sonner";

export default function Home() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[1100] focus:rounded-xl focus:bg-[#050816] focus:px-4 focus:py-2.5 focus:font-mono focus:text-xs focus:font-semibold focus:text-cyan-200 focus:border focus:border-cyan-400/60 focus:shadow-[0_0_25px_rgba(34,211,238,0.35)]"
      >
        Skip to main content
      </a>
      <ReactLenis root />
      <CustomCursor />
      <Navbar />
      <ScrollTelemetryRail />
      <RajatAssistant />
      <Toaster position="top-center" richColors />
      <main id="main-content" tabIndex={-1} className="relative focus:outline-none">
        <Hero />
        <About />
        <WorkExperience />
        <Projects />
        <Testimonials />
        <Contact />
      </main>
    </>
  );
}
