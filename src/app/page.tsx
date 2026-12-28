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
      <Toaster position="top-center" richColors />
      <main id="main-content" tabIndex={-1} className="relative focus:outline-none">
        <Hero />
        <About />
        <WorkExperience />
        <Projects />
        <Testimonials />
        <Contact />
      </main>
      <footer className="relative border-t border-white/10 bg-[#030308] py-8 text-center text-xs text-slate-400">
        <div className="mx-auto max-w-6xl px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono tracking-wide text-slate-300">
            Made by Rajat{" "}
            <span className="text-slate-500">· Rajat Raghuvanshi</span>
          </p>
          <p className="text-slate-500">
            © {new Date().getFullYear()} Made by Rajat. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
