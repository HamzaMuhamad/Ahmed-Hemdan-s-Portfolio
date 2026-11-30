"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { clientTestimonials } from "../../data/clientTestimonials";
import {
  ABOUT_NAVIGATION_REQUEST_EVENT,
  CLIENTS_NAVIGATION_REQUEST_EVENT,
} from "../../data/navigation";
import ClientTestimonials from "./ClientTestimonials";
import AboutSection from "./AboutSection";
import TestimonialCard from "./TestimonialCard";

function DecorativeTestimonialsCopy({
  isMarqueePaused,
}: {
  isMarqueePaused: boolean;
}) {
  const secondMarqueeSequence = [
    ...clientTestimonials.slice(1),
    clientTestimonials[0],
  ];
  const testimonialMarqueeRows = [
    { direction: "left", testimonials: clientTestimonials },
    { direction: "right", testimonials: secondMarqueeSequence },
  ] as const;

  return (
    <div className="about-split-testimonials-copy">
      <div className="client-testimonials-content">
        <div className="client-testimonials-heading-row">
          <div className="client-testimonials-title-group">
            <h2>Clients, in their words</h2>
            <span className="client-testimonials-sample-badge">Sample testimonials</span>
          </div>
          <span className="client-testimonials-motion-toggle">
            {isMarqueePaused ? "Play" : "Pause"}
          </span>
        </div>
        <div className="client-testimonials-marquees" aria-hidden="true">
          {testimonialMarqueeRows.map(({ direction, testimonials }) => (
            <div
              key={direction}
              className={`testimonial-marquee-row testimonial-marquee-row--${direction} is-marquee-motion-enabled${isMarqueePaused ? " is-paused" : ""}`}
              style={{ "--testimonial-marquee-duration": "50s" } as CSSProperties}
            >
              <div className="testimonial-marquee-track">
                {[0, 1].map((duplicateIndex) => (
                  <div className="testimonial-marquee-set" key={duplicateIndex}>
                    {testimonials.map((testimonial) => (
                      <TestimonialCard
                        key={`${testimonial.id}-${duplicateIndex}`}
                        testimonial={testimonial}
                        isHiddenFromAssistiveTech
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AboutSplitTransition() {
  const aboutSectionStageRef = useRef<HTMLDivElement>(null);
  const previousSectionLeftHalfRef = useRef<HTMLDivElement>(null);
  const previousSectionRightHalfRef = useRef<HTMLDivElement>(null);
  const splitCaretRef = useRef<HTMLDivElement>(null);
  const aboutLayerRef = useRef<HTMLDivElement>(null);
  const requestedPinnedSceneRef = useRef<"about" | "clients" | null>(null);
  const [isTransitionReady, setIsTransitionReady] = useState(false);
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);

  useEffect(() => {
    const aboutSectionStage = aboutSectionStageRef.current;
    if (!aboutSectionStage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const stageElementForAboutNavigation = aboutSectionStage;

    let isDisposed = false;
    let transitionObserver: IntersectionObserver | undefined;
    let revertAnimationContext: (() => void) | undefined;
    let aboutScrollTrigger:
      | { start: number; end: number; refresh: () => void }
      | undefined;

    function scrollToRequestedPinnedScene() {
      const requestedPinnedScene = requestedPinnedSceneRef.current;
      if (!requestedPinnedScene) return;

      window.requestAnimationFrame(() => {
        if (requestedPinnedSceneRef.current !== requestedPinnedScene) return;
        const scrollTrigger = aboutScrollTrigger;
        if (scrollTrigger) {
          scrollTrigger.refresh();
          window.requestAnimationFrame(() => {
            if (requestedPinnedSceneRef.current !== requestedPinnedScene) return;
            window.scrollTo({
              top:
                requestedPinnedScene === "clients"
                  ? scrollTrigger.start
                  : Math.max(scrollTrigger.start, scrollTrigger.end - 1),
              behavior: "smooth",
            });
          });
          return;
        }

        window.scrollTo({
          top:
            stageElementForAboutNavigation.getBoundingClientRect().top +
            window.scrollY,
          behavior: "auto",
        });
      });
    }

    function handleAboutHashNavigation() {
      requestedPinnedSceneRef.current =
        window.location.hash === "#about"
          ? "about"
          : window.location.hash === "#clients"
            ? "clients"
            : null;
      scrollToRequestedPinnedScene();
    }

    function handleAboutNavigationRequest() {
      requestedPinnedSceneRef.current = "about";
      scrollToRequestedPinnedScene();
    }

    function handleClientsNavigationRequest() {
      requestedPinnedSceneRef.current = "clients";
      scrollToRequestedPinnedScene();
    }

    function handleNavigationLinkClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const clickedLink = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!clickedLink) return;

      requestedPinnedSceneRef.current =
        clickedLink.hash === "#about"
          ? "about"
          : clickedLink.hash === "#clients"
            ? "clients"
            : null;
      scrollToRequestedPinnedScene();
    }

    requestedPinnedSceneRef.current =
      window.location.hash === "#about"
        ? "about"
        : window.location.hash === "#clients"
          ? "clients"
          : null;
    document.addEventListener("click", handleNavigationLinkClick);
    window.addEventListener(
      ABOUT_NAVIGATION_REQUEST_EVENT,
      handleAboutNavigationRequest,
    );
    window.addEventListener(
      CLIENTS_NAVIGATION_REQUEST_EVENT,
      handleClientsNavigationRequest,
    );
    window.addEventListener("hashchange", handleAboutHashNavigation);
    window.addEventListener("popstate", handleAboutHashNavigation);
    scrollToRequestedPinnedScene();

    const initializeSplitTransition = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (isDisposed) return;

        gsap.registerPlugin(ScrollTrigger);
        setIsTransitionReady(true);

        requestAnimationFrame(() => {
          if (isDisposed) return;
          const previousSectionLeftHalf = previousSectionLeftHalfRef.current;
          const previousSectionRightHalf = previousSectionRightHalfRef.current;
          const previousSectionContent = aboutSectionStage.querySelector(
            ".about-split-previous-content",
          );
          const splitCaret = splitCaretRef.current;
          const aboutLayer = aboutLayerRef.current;
          if (
            !previousSectionLeftHalf ||
            !previousSectionRightHalf ||
            !previousSectionContent ||
            !splitCaret ||
            !aboutLayer
          ) {
            return;
          }

          const animationContext = gsap.context(() => {
            const splitScrollTimeline = gsap.timeline({
              scrollTrigger: {
                trigger: aboutSectionStage,
                start: "top top",
                end: "+=220%",
                pin: true,
                scrub: 0.6,
                onUpdate: (scrollTriggerInstance) => {
                  const testimonialsHaveBeenCut =
                    scrollTriggerInstance.progress >= 0.42;
                  previousSectionContent.setAttribute(
                    "aria-hidden",
                    String(testimonialsHaveBeenCut),
                  );
                },
              },
            });
            aboutScrollTrigger = splitScrollTimeline.scrollTrigger;
            splitScrollTimeline
              .to(
                previousSectionContent,
                { autoAlpha: 0, duration: 0.12, ease: "none" },
                0.42,
              )
              .fromTo(splitCaret, { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "none" }, 0)
              .to(splitCaret, { autoAlpha: 0, duration: 0.08, ease: "none" }, 0.44)
              .fromTo(
                previousSectionLeftHalf,
                { xPercent: 0 },
                { xPercent: -100, duration: 0.5, ease: "power2.inOut" },
                0.42,
              )
              .fromTo(
                previousSectionRightHalf,
                { xPercent: 0 },
                { xPercent: 100, duration: 0.5, ease: "power2.inOut" },
                0.42,
              )
              .fromTo(
                aboutLayer,
                { scale: 0.93 },
                { scale: 1, duration: 0.5, ease: "power2.out" },
                0.42,
              )
              .fromTo(
                aboutLayer.querySelectorAll<HTMLElement>("[data-about-reveal]"),
                { y: 28, autoAlpha: 0 },
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.25,
                  stagger: 0.06,
                  ease: "power2.out",
                },
                0.62,
              )
              .set(aboutLayer, { pointerEvents: "auto" }, 0.92)
              // Keep the revealed About scene pinned briefly for comfortable reading.
              .to({}, { duration: 0.5 });
          }, aboutSectionStage);
          revertAnimationContext = () => animationContext.revert();
          scrollToRequestedPinnedScene();
        });
      } catch (error) {
        console.error("Unable to load the About split transition; showing both sections normally.", error);
      }
    };

    transitionObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          transitionObserver?.disconnect();
          void initializeSplitTransition();
        }
      },
      { rootMargin: "100px" },
    );
    transitionObserver.observe(aboutSectionStage);

    return () => {
      isDisposed = true;
      transitionObserver?.disconnect();
      revertAnimationContext?.();
      document.removeEventListener("click", handleNavigationLinkClick);
      window.removeEventListener(
        ABOUT_NAVIGATION_REQUEST_EVENT,
        handleAboutNavigationRequest,
      );
      window.removeEventListener(
        CLIENTS_NAVIGATION_REQUEST_EVENT,
        handleClientsNavigationRequest,
      );
      window.removeEventListener("hashchange", handleAboutHashNavigation);
      window.removeEventListener("popstate", handleAboutHashNavigation);
    };
  }, []);

  return (
    <>
      <div
        ref={aboutSectionStageRef}
        className={`about-split-stage${isTransitionReady ? " is-transition-ready" : ""}`}
      >
        <div className="about-split-previous-content">
          <ClientTestimonials
            isTransitionManaged
            isMarqueeMotionEnabled={isTransitionReady}
            isMarqueePaused={isMarqueePaused}
            onMarqueePauseToggle={() => setIsMarqueePaused((paused) => !paused)}
          />
        </div>
        <div ref={aboutLayerRef} className="about-split-about-layer">
          <AboutSection />
        </div>
        {isTransitionReady && (
          <>
            <div
              ref={previousSectionLeftHalfRef}
              className="about-split-previous-half about-split-previous-half--left"
              aria-hidden="true"
            >
              <DecorativeTestimonialsCopy isMarqueePaused={isMarqueePaused} />
            </div>
            <div
              ref={previousSectionRightHalfRef}
              className="about-split-previous-half about-split-previous-half--right"
              aria-hidden="true"
            >
              <DecorativeTestimonialsCopy isMarqueePaused={isMarqueePaused} />
            </div>
            <div ref={splitCaretRef} className="about-split-caret" aria-hidden="true">
              <span>CUT</span>
            </div>
          </>
        )}
      </div>
      <svg
        className="about-next-section-guide"
        viewBox="0 0 100 88"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path d="M50 0 70 14 30 28 70 42 30 56 50 70 50 88" />
        <circle cx="50" cy="88" r="3.5" />
      </svg>
    </>
  );
}
