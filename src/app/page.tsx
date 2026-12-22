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
      <ReactLenis root />
      <CustomCursor />
      <Navbar />
      <ScrollTelemetryRail />
      <RajatAssistant />
      <Toaster position="top-center" richColors />
      <main className="relative">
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
