import Image from "next/image";
import type { CSSProperties } from "react";
import {
  aboutBioParagraphs,
  aboutPortraitAltText,
  aboutPortraitPath,
  portraitFadeStartPercentage,
} from "../../data/aboutContent";
import { withBasePath } from "@/lib/siteConfig";

export default function AboutSection() {
  return (
    <section id="about" className="about-section" aria-labelledby="about-heading">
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
        <h2 id="about-heading" className="about-heading" data-about-reveal>
          About
        </h2>
        {aboutBioParagraphs.map(({ id, segments }) => (
          <p
            key={id}
            className="about-biography"
            data-about-reveal
          >
            {segments.map((segment) =>
              segment.type === "brand" ? (
                <span
                  key={segment.content}
                  className="about-brand-highlight"
                >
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
