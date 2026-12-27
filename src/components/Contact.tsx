"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ContactForm from "./forms/ContactForm";
import { socialLinks } from "@/lib/constants";
import { QuantumPrism3D } from "./QuantumPrism3D";

gsap.registerPlugin(ScrollTrigger);

export function Contact() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const getInTouchRef = useRef<HTMLDivElement>(null);
  const followMeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Heading entrance
        gsap.from(headingRef.current, {
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 100%",
            end: "top 70%",
            scrub: 1,
          },
          opacity: 0,
          y: 100,
          scale: 0.9,
        });

        // Description entrance
        gsap.from(descriptionRef.current, {
          scrollTrigger: {
            trigger: descriptionRef.current,
            start: "top 80%",
            end: "top 50%",
            scrub: 1,
          },
          opacity: 0,
          y: 50,
          scale: 0.95,
        });

        // Get in Touch container entrance
        if (getInTouchRef.current) {
          gsap.from(getInTouchRef.current, {
            scrollTrigger: {
              trigger: getInTouchRef.current,
              start: "top 80%",
              end: "top 70%",
              scrub: 1,
            },
            opacity: 0,
            x: 100,
            scale: 0.95,
          });

          // Animate individual contact items
          const contactItems =
            getInTouchRef.current.querySelectorAll(".contact-item");
          contactItems.forEach((item, index) => {
            gsap.from(item, {
              scrollTrigger: {
                trigger: getInTouchRef.current,
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
              opacity: 0,
              x: 50,
              delay: index * 0.1,
              duration: 0.6,
              ease: "power2.out",
            });
          });
        }

        // Follow Me container entrance
        if (followMeRef.current) {
          gsap.from(followMeRef.current, {
            scrollTrigger: {
              trigger: followMeRef.current,
              start: "top 100%",
              end: "top 70%",
              scrub: 1,
            },
            opacity: 0,
            x: 100,
            scale: 0.95,
          });

          // Animate social links with stagger
          const socialItems =
            followMeRef.current.querySelectorAll(".social-item");
          socialItems.forEach((item, index) => {
            gsap.from(item, {
              scrollTrigger: {
                trigger: followMeRef.current,
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
              opacity: 0,
              scale: 0.8,
              rotation: -10,
              delay: index * 0.15,
              duration: 0.6,
              ease: "back.out(1.7)",
            });
          });
        }

        // Morph background orb based on mouse position
        const handleMouseMove = (e: MouseEvent) => {
          if (!sectionRef.current || !orbRef.current) return;

          const rect = sectionRef.current.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;

          gsap.to(orbRef.current, {
            x: (x - 50) * 2,
            y: (y - 50) * 2,
            duration: 2,
            ease: "power2.out",
          });
        };

        const currentSection = sectionRef.current;
        currentSection?.addEventListener("mousemove", handleMouseMove);

        return () => {
          currentSection?.removeEventListener("mousemove", handleMouseMove);
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [] }
  );

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#05050d]"
    >
      {/* Animated Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px]" />
        {/* Mouse-following orb */}
        <div
          ref={orbRef}
          className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/12 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-24">
        <div className="max-w-6xl w-full">
          {/* Section Heading */}
          <div className="text-center mb-16">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3.5 py-1 font-mono text-xs tracking-widest text-cyan-300 uppercase">
              <span>05</span>
              <span className="text-white/20">{"//"}</span>
              <span>Transmission</span>
            </div>
            <h2
              ref={headingRef}
              className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 tracking-tight"
            >
              Let&apos;s{" "}
              <span className="bg-linear-to-r from-cyan-300 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Connect
              </span>
            </h2>
            <p
              ref={descriptionRef}
              className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto font-light"
            >
              Have a project in mind? Let&apos;s work together to create
              something amazing!
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <ContactForm />

            {/* Contact Info, Interactive 3D Prism & Social */}
            <div className="space-y-6">
              {/* Interactive 3D Quantum Prism Card */}
              <div className="relative rounded-2xl bg-[#080a16]/90 backdrop-blur-xl border border-white/10 p-5 overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[10px] tracking-widest text-cyan-300 uppercase">
                    SIGNAL // QUANTUM NODE
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    INTERACTIVE 3D
                  </span>
                </div>
                <QuantumPrism3D />
              </div>

              {/* Contact Details */}
              <div
                ref={getInTouchRef}
                className="relative rounded-2xl bg-[#080a16]/90 backdrop-blur-xl border border-white/10 p-8 overflow-hidden"
              >
                <div className="absolute inset-0 bg-linear-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5" />

                <div className="relative z-10 space-y-6">
                  <h3 className="text-2xl font-bold text-white mb-6">
                    Get in Touch
                  </h3>

                  {/* Email */}
                  <div className="contact-item flex items-start gap-4">
                    <div
                      aria-hidden="true"
                      className="w-12 h-12 rounded-xl bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform"
                    >
                      📧
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Email</p>
                      <a
                        href="mailto:rajat.karnal@gmail.com"
                        className="text-white font-medium transition-colors rounded"
                      >
                        rajat.karnal@gmail.com
                      </a>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="contact-item flex items-start gap-4">
                    <div
                      aria-hidden="true"
                      className="w-12 h-12 rounded-xl bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform"
                    >
                      📍
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Location</p>
                      <p className="text-white font-medium">
                        Chandigarh, India
                      </p>
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="contact-item flex items-start gap-4">
                    <div
                      aria-hidden="true"
                      className="w-12 h-12 rounded-xl bg-linear-to-br from-green-500 to-emerald-500 flex items-center justify-center text-2xl shrink-0"
                    >
                      ✅
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-1">
                        Availability
                      </p>
                      <p className="text-white font-medium">
                        Open for opportunities
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div
                ref={followMeRef}
                className="relative rounded-2xl bg-[#080a16]/90 backdrop-blur-xl border border-white/10 p-8 overflow-hidden"
              >
                <div className="absolute inset-0 bg-linear-to-br from-pink-500/5 via-orange-500/5 to-red-500/5" />

                <div className="relative z-10">
                  <h3 className="text-2xl font-bold text-white mb-6">
                    Follow Me
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    {socialLinks.map((social) => (
                      <a
                        key={social.name}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-item group relative p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all duration-300 hover:scale-105"
                        data-cursor={social.name}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div
                            aria-hidden="true"
                            className={`w-12 h-12 rounded-lg bg-linear-to-br ${social.color} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform`}
                          >
                            <social.icon className="w-6 h-6" />
                          </div>
                          <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                            {social.name}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
