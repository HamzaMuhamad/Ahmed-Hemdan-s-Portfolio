"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { featuredVideos } from "../../data/featuredVideos";
import {
  ABOUT_NAVIGATION_REQUEST_EVENT,
  WORKS_NAVIGATION_REQUEST_EVENT,
} from "../../data/navigation";
import FeaturedVideos from "./FeaturedVideos";
import AboutSection from "./AboutSection";
import FeaturedVideoCard from "./FeaturedVideoCard";

function DecorativeFeaturedVideosCopy() {
  const featuredVideoMarqueeRows = [
    { direction: "left", featuredVideos },
  ] as const;

  return (
    <div className="about-split-featured-videos-copy">
      <div className="featured-videos-content">
        <div className="featured-videos-heading-row">
          <div className="featured-videos-title-group">
            <h2>Featured Videos</h2>
            <span className="featured-videos-sample-badge">Sample videos</span>
          </div>
        </div>
        <div className="featured-videos-marquees" aria-hidden="true">
          {featuredVideoMarqueeRows.map(({ direction, featuredVideos }) => (
            <div
              key={direction}
              className={`featured-video-marquee-row featured-video-marquee-row--${direction} is-marquee-motion-enabled`}
              style={{ "--featured-video-marquee-duration": "50s" } as CSSProperties}
            >
              <div className="featured-video-marquee-track">
                {[0, 1].map((duplicateIndex) => (
                  <div className="featured-video-marquee-set" key={duplicateIndex}>
                    {featuredVideos.map((featuredVideo) => (
                      <FeaturedVideoCard
                        key={`${featuredVideo.id}-${duplicateIndex}`}
                        featuredVideo={featuredVideo}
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
  const aboutLayerRef = useRef<HTMLDivElement>(null);
  const requestedPinnedSceneRef = useRef<"about" | "works" | null>(null);
  const [isTransitionReady, setIsTransitionReady] = useState(false);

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
                requestedPinnedScene === "works"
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
          : window.location.hash === "#works" || window.location.hash === "#clients"
            ? "works"
            : null;
      scrollToRequestedPinnedScene();
    }

    function handleAboutNavigationRequest() {
      requestedPinnedSceneRef.current = "about";
      scrollToRequestedPinnedScene();
    }

    function handleWorksNavigationRequest() {
      requestedPinnedSceneRef.current = "works";
      scrollToRequestedPinnedScene();
    }

    function handleNavigationLinkClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const clickedLink = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!clickedLink) return;

      requestedPinnedSceneRef.current =
        clickedLink.hash === "#about"
          ? "about"
          : clickedLink.hash === "#works" || clickedLink.hash === "#clients"
            ? "works"
            : null;
      scrollToRequestedPinnedScene();
    }

    requestedPinnedSceneRef.current =
      window.location.hash === "#about"
        ? "about"
        : window.location.hash === "#works" || window.location.hash === "#clients"
          ? "works"
          : null;
    document.addEventListener("click", handleNavigationLinkClick);
    window.addEventListener(
      ABOUT_NAVIGATION_REQUEST_EVENT,
      handleAboutNavigationRequest,
    );
    window.addEventListener(
      WORKS_NAVIGATION_REQUEST_EVENT,
      handleWorksNavigationRequest,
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
          const aboutLayer = aboutLayerRef.current;
          if (
            !previousSectionLeftHalf ||
            !previousSectionRightHalf ||
            !previousSectionContent ||
            !aboutLayer
          ) {
            return;
          }

          const splitTransitionStartPosition = 0.52;
          const animationContext = gsap.context(() => {
            const splitScrollTimeline = gsap.timeline({
              scrollTrigger: {
                trigger: aboutSectionStage,
                start: "top top",
                end: "+=220%",
                pin: true,
                scrub: 0.6,
                onUpdate: (scrollTriggerInstance) => {
                  const featuredVideosHaveBeenCut =
                    scrollTriggerInstance.progress >= 0.42;
                  previousSectionContent.setAttribute(
                    "aria-hidden",
                    String(featuredVideosHaveBeenCut),
                  );
                  aboutLayer.style.pointerEvents =
                    scrollTriggerInstance.progress >= 0.92 ? "auto" : "none";
                },
              },
            });
            aboutScrollTrigger = splitScrollTimeline.scrollTrigger;
            splitScrollTimeline
              .to(
                previousSectionContent,
                { autoAlpha: 0, duration: 0.12, ease: "none" },
                splitTransitionStartPosition,
              )
              .fromTo(
                previousSectionLeftHalf,
                {
                  xPercent: 0,
                  boxShadow: "0 0 0 rgba(43, 27, 29, 0)",
                },
                {
                  xPercent: -100,
                  boxShadow: "10px 0 40px rgba(43, 27, 29, 0.28)",
                  duration: 0.5,
                  ease: "power2.inOut",
                },
                splitTransitionStartPosition,
              )
              .fromTo(
                previousSectionRightHalf,
                {
                  xPercent: 0,
                  boxShadow: "0 0 0 rgba(43, 27, 29, 0)",
                },
                {
                  xPercent: 100,
                  boxShadow: "-10px 0 40px rgba(43, 27, 29, 0.28)",
                  duration: 0.5,
                  ease: "power2.inOut",
                },
                splitTransitionStartPosition,
              )
              .fromTo(
                aboutLayer,
                { scale: 0.93 },
                { scale: 1, duration: 0.5, ease: "power2.out" },
                splitTransitionStartPosition,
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
                splitTransitionStartPosition + 0.2,
              )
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
        WORKS_NAVIGATION_REQUEST_EVENT,
        handleWorksNavigationRequest,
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
          <FeaturedVideos />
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
              <DecorativeFeaturedVideosCopy />
            </div>
            <div
              ref={previousSectionRightHalfRef}
              className="about-split-previous-half about-split-previous-half--right"
              aria-hidden="true"
            >
              <DecorativeFeaturedVideosCopy />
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
