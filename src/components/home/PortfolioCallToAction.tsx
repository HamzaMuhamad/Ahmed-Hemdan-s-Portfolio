"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

// PLACEHOLDER: Confirm the reply time, consultation offer, and revision policy before publishing.
const callToActionTrustItems = [
  "Reply within 24h",
  "Free first consultation",
  "Revisions included",
];

// PLACEHOLDER: Confirm these steps match Ahmad's actual client workflow.
const callToActionJourneySteps = [
  {
    number: "01",
    title: "Tell me about your project",
  },
  {
    number: "02",
    title: "I send a plan and price",
  },
  {
    number: "03",
    title: "We start editing",
  },
];



export default function PortfolioCallToAction() {
  const callToActionSectionRef = useRef<HTMLElement>(null);
  const callToActionButtonRef = useRef<HTMLAnchorElement>(null);
  const horizontalJourneyLineRef = useRef<HTMLSpanElement>(null);
  const verticalJourneyLineRef = useRef<HTMLSpanElement>(null);
  const journeyToButtonLineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const callToActionSection = callToActionSectionRef.current;
    const callToActionButton = callToActionButtonRef.current;
    const horizontalJourneyLine = horizontalJourneyLineRef.current;
    const verticalJourneyLine = verticalJourneyLineRef.current;
    const journeyToButtonLine = journeyToButtonLineRef.current;

    if (
      !callToActionSection
      || !callToActionButton
      || !horizontalJourneyLine
      || !verticalJourneyLine
      || !journeyToButtonLine
    ) {
      return;
    }

    const reducedMotionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let isDisposed = false;
    let transitionObserver: IntersectionObserver | undefined;
    let revertCallToActionMotion: (() => void) | undefined;

    const initializeCallToActionMotion = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (isDisposed || reducedMotionPreference.matches) return;

        gsap.registerPlugin(ScrollTrigger);
        const headlineLines = callToActionSection.querySelectorAll(
          ".portfolio-cta-headline-line",
        );
        const journeyStepDots = callToActionSection.querySelectorAll(
          ".portfolio-cta-step-dot",
        );
        const trustItems = callToActionSection.querySelectorAll(
          ".portfolio-cta-trust-item",
        );

        const callToActionMotionContext = gsap.context(() => {
          const callToActionScrollTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: headlineLines[0],
              start: "top 80%",
              end: "+=60%",
              scrub: 0.6,
            },
          });

          callToActionScrollTimeline
            .fromTo(
              headlineLines,
              { autoAlpha: 0, y: 34 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.38,
                stagger: 0.1,
                ease: "power3.out",
              },
              0,
            )
            .fromTo(
              horizontalJourneyLine,
              { scaleX: 0 },
              { scaleX: 1, duration: 0.3, ease: "none" },
              0.45,
            )
            .fromTo(
              verticalJourneyLine,
              { scaleY: 0 },
              { scaleY: 1, duration: 0.38, ease: "none" },
              0.45,
            )
            .fromTo(
              journeyStepDots,
              { autoAlpha: 0, scale: 0.55 },
              {
                autoAlpha: 1,
                scale: 1,
                duration: 0.18,
                stagger: 0.1,
                ease: "back.out(1.7)",
              },
              0.86,
            )
            .fromTo(
              journeyToButtonLine,
              { scaleY: 0 },
              { scaleY: 1, duration: 0.15, ease: "none" },
              1.25,
            )
            .fromTo(
              callToActionButton,
              { autoAlpha: 0, y: 18 },
              { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" },
              1.4,
            )
            .fromTo(
              trustItems,
              { autoAlpha: 0, y: 12 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.17,
                stagger: 0.06,
                ease: "power2.out",
              },
              1.62,
            );

          gsap.fromTo(
            callToActionButton,
            { boxShadow: "0 0 0 0 rgba(184, 98, 59, 0)" },
            {
              boxShadow: "0 0 28px 8px rgba(184, 98, 59, 0.28)",
              duration: 0.55,
              repeat: 1,
              yoyo: true,
              ease: "sine.inOut",
              scrollTrigger: {
                trigger: callToActionButton,
                start: "top 85%",
                toggleActions: "play none none none",
              },
            },
          );
        }, callToActionSection);

        revertCallToActionMotion = () => callToActionMotionContext.revert();
      } catch (error) {
        console.error(
          "Unable to load call-to-action motion; keeping the content visible.",
          error,
        );
      }
    };

    const observeCallToActionSection = () => {
      transitionObserver?.disconnect();
      transitionObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            transitionObserver?.disconnect();
            void initializeCallToActionMotion();
          }
        },
        { rootMargin: "200px" },
      );
      transitionObserver.observe(callToActionSection);
    };

    const handleReducedMotionPreferenceChange = () => {
      if (reducedMotionPreference.matches) {
        transitionObserver?.disconnect();
        revertCallToActionMotion?.();
        revertCallToActionMotion = undefined;
        return;
      }
      if (!revertCallToActionMotion) observeCallToActionSection();
    };

    reducedMotionPreference.addEventListener(
      "change",
      handleReducedMotionPreferenceChange,
    );
    if (!reducedMotionPreference.matches) observeCallToActionSection();

    return () => {
      isDisposed = true;
      transitionObserver?.disconnect();
      revertCallToActionMotion?.();
      reducedMotionPreference.removeEventListener(
        "change",
        handleReducedMotionPreferenceChange,
      );
    };
  }, []);

  return (
    <section
      ref={callToActionSectionRef}
      className="relative isolate flex flex-col overflow-hidden px-5 pb-[max(clamp(40px,6.25vw,120px),env(safe-area-inset-bottom))] pt-[clamp(3rem,7svh,5rem)] text-[var(--bg)] sm:px-8 lg:px-20"
      style={{
        backgroundColor: "var(--ink)",
      }}
      aria-labelledby="portfolio-call-to-action-heading"
    >
      {/* PLACEHOLDER: Insert an authorized muted, looping video here when its asset is provided. */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        data-background-video-slot
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[clamp(40px,6.25vw,120px)] bg-gradient-to-b from-transparent to-[var(--bg)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-x-[-18%] top-[10svh] z-[2] h-[32svh] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(158,27,66,0.18),transparent_68%)] blur-3xl" />
      <svg
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-[clamp(30px,3vw,44px)] w-full"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M0 0 L0 120 C360 0 1080 0 1440 120 L1440 0 Z"
          fill="var(--bg)"
        />
      </svg>

      <div className="relative z-[3] mx-auto flex w-full max-w-6xl flex-col items-start">
        <p className="font-sans text-sm font-medium tracking-wide text-[var(--bg)] sm:text-base">
          Ready for your next scene?
        </p>

        <h2
          id="portfolio-call-to-action-heading"
          className="mt-4 max-w-[18ch] font-serif text-[clamp(2.25rem,6.6vw,5.5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-[var(--bg)]"
          style={{
            fontOpticalSizing: "none",
            fontVariationSettings: '"opsz" 48, "wght" 500',
          }}
        >
          <span className="portfolio-cta-headline-line block">
            Let&apos;s turn your footage
          </span>
          <span className="portfolio-cta-headline-line block">
            into a story people
          </span>
          <span className="portfolio-cta-headline-line block">
            finish watching.
          </span>
        </h2>

        {/* PLACEHOLDER: Confirm the response and revision details in this supporting copy. */}
        <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-[color:rgba(243,233,220,0.82)] sm:text-lg">
          Share what you&apos;re making. I&apos;ll send a clear plan and price before
          editing begins.
        </p>

        <div className="relative mt-8 w-full max-w-5xl">
          <span
            ref={horizontalJourneyLineRef}
            className="pointer-events-none absolute left-[16.66%] right-[16.66%] top-5 hidden h-px origin-left bg-[color:rgba(243,233,220,0.34)] md:block"
            aria-hidden="true"
          />
          <span
            ref={verticalJourneyLineRef}
            className="pointer-events-none absolute bottom-0 left-1/2 top-5 w-px origin-top -translate-x-1/2 bg-[color:rgba(243,233,220,0.34)] md:hidden"
            aria-hidden="true"
          />
          <ol className="relative grid gap-4 md:grid-cols-3 md:gap-6">
            {callToActionJourneySteps.map((journeyStep) => (
              <li
                className="flex flex-col items-center text-center"
                key={journeyStep.number}
              >
                <span
                  className="portfolio-cta-step-dot relative z-[1] grid size-9 place-items-center rounded-full border border-[color:rgba(243,233,220,0.46)] bg-[var(--ink)] font-sans text-xs font-semibold text-[var(--bg)]"
                  aria-hidden="true"
                >
                  {journeyStep.number}
                </span>
                <h3 className="mt-2 font-sans text-sm font-semibold text-[var(--bg)] sm:text-base">
                  {journeyStep.title}
                </h3>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex w-full flex-col items-center">
          <span
            ref={journeyToButtonLineRef}
            className="h-8 w-px origin-top bg-[color:rgba(243,233,220,0.48)]"
            aria-hidden="true"
          />
          <Link
            ref={callToActionButtonRef}
            className="group inline-flex min-h-14 items-center justify-center gap-4 rounded-full bg-[var(--terra)] px-7 py-4 font-sans text-base font-semibold text-[var(--bg)] shadow-[0_12px_34px_rgba(0,0,0,0.2)] transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:bg-[var(--rasp)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--bg)] motion-reduce:transition-none sm:px-9 sm:text-lg"
            href="/contact"
          >
            <span>Start your project</span>
            <span
              className="inline-block transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1"
              aria-hidden="true"
            >
              ↗
            </span>
          </Link>

          <ul           className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {callToActionTrustItems.map((trustItem) => (
              <li
                className="portfolio-cta-trust-item inline-flex items-center gap-2 font-sans text-xs text-[color:rgba(243,233,220,0.76)] sm:text-sm"
                key={trustItem}
              >
                <span className="text-[var(--terra)]" aria-hidden="true">
                  ✓
                </span>
                {trustItem}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
