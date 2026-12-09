"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import {
  aboutBioParagraphs,
  aboutPortraitAltText,
  aboutPortraitPath,
  portraitFadeStartPercentage,
} from "../../data/aboutContent";
import { withBasePath } from "@/lib/siteConfig";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export default function AboutSection() {
  const aboutSectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const aboutSection = aboutSectionRef.current;
        const featuredVideosSection = document.getElementById("works");
        const featuredVideosContent =
          featuredVideosSection?.querySelector<HTMLElement>(
            ".featured-videos-content",
          );
        if (!aboutSection || !featuredVideosSection || !featuredVideosContent) {
          return;
        }

        ScrollTrigger.create({
          trigger: aboutSection,
          start: "top bottom",
          end: "top top",
          pin: featuredVideosSection,
          pinSpacing: false,
        });

        gsap.to(featuredVideosContent, {
          scale: 0.94,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: aboutSection,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });

        const headingSplit = SplitText.create(".about-heading", {
          type: "chars",
          mask: "chars",
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: aboutSection,
            start: "top 35%",
            toggleActions: "play none none reverse",
          },
          defaults: { ease: "power3.out" },
        });

        tl.fromTo(
          ".about-portrait",
          { opacity: 0 },
          { opacity: 1, duration: 1.2 },
          0,
        )
          .fromTo(
            ".about-portrait-image",
            { scale: 1.18 },
            { scale: 1, duration: 1.8, ease: "power2.out" },
            0,
          )
          .fromTo(
            headingSplit.chars,
            { yPercent: 110 },
            { yPercent: 0, stagger: 0.06, duration: 0.9 },
            0.25,
          )
          .fromTo(
            ".about-biography",
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, stagger: 0.15, duration: 0.9 },
            0.6,
          );

        return () => headingSplit.revert();
      });

      return () => mm.revert();
    },
    { scope: aboutSectionRef },
  );

  return (
    <section
      ref={aboutSectionRef}
      id="about"
      className="about-section"
      aria-labelledby="about-heading"
    >
      <div
        className="about-portrait"
        style={{ "--portrait-fade-start": `${portraitFadeStartPercentage}%` } as CSSProperties}
      >
        <Image
          src={withBasePath(aboutPortraitPath)}
          alt={aboutPortraitAltText}
          fill
          sizes="(max-width: 720px) 92vw, 60vw"
          className="about-portrait-image"
          priority
        />
      </div>
      <div className="about-copy">
        <h2 id="about-heading" className="about-heading">
          About
        </h2>
        {aboutBioParagraphs.map(({ id, segments }) => (
          <p key={id} className="about-biography">
            {segments.map((segment) =>
              segment.type === "brand" ? (
                <span key={segment.content} className="about-brand-highlight">
                  {segment.content}
                </span>
              ) : (
                segment.content
              ),
            )}
          </p>
        ))}
      </div>
    </section>
  );
}