"use client";

import { useEffect, useRef, useState } from "react";
import { clientTestimonials } from "../../data/clientTestimonials";
import { formatTimecode } from "../../lib/timecode";
import TestimonialMarqueeRow from "./TestimonialMarqueeRow";

function getRotatedTestimonials() {
  return [...clientTestimonials.slice(1), clientTestimonials[0]];
}

interface ClientTestimonialsProps {
  isTransitionManaged?: boolean;
  isMarqueeMotionEnabled?: boolean;
  isMarqueePaused?: boolean;
  onMarqueePauseToggle?: () => void;
}

export default function ClientTestimonials({
  isTransitionManaged = false,
  isMarqueeMotionEnabled: isManagedMarqueeMotionEnabled = false,
  isMarqueePaused: isManagedMarqueePaused = false,
  onMarqueePauseToggle,
}: ClientTestimonialsProps) {
  const stageRef = useRef<HTMLElement>(null);
  const slateRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cutLineRef = useRef<HTMLDivElement>(null);
  const cutTimecodeRef = useRef<HTMLSpanElement>(null);
  const [isInternallyPaused, setIsInternallyPaused] = useState(false);
  const [isMarqueeWaitingForReveal, setIsMarqueeWaitingForReveal] = useState(false);
  const [isMarqueeMotionEnabled, setIsMarqueeMotionEnabled] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const slate = slateRef.current;
    const scene = sceneRef.current;
    const cutLine = cutLineRef.current;
    const timecode = cutTimecodeRef.current;
    if (!stage || !slate || !scene || !cutLine || !timecode) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (isTransitionManaged) return;

    let disposed = false;
    let hasMarqueeRevealStarted = false;
    let context: { revert: () => void } | undefined;
    let scrollTrigger: { kill: () => void; progress: number } | undefined;

    const releaseMarqueesAfterReveal = () => {
      if (hasMarqueeRevealStarted) return;
      hasMarqueeRevealStarted = true;
      stage.querySelectorAll(".testimonial-marquee-row").forEach((testimonialMarqueeRow) => {
        testimonialMarqueeRow.classList.remove("is-marquee-waiting-for-reveal");
      });
      setIsMarqueeWaitingForReveal(false);
    };

    const initializeTransition = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);

        const renderTransition = (progress: number) => {
          scene!.style.clipPath = `inset(0 0 ${(1 - progress) * 100}% 0)`;
          cutLine!.style.top = `${progress * 100}%`;
          cutLine!.style.opacity = String(Math.min(1, (1 - progress) / 0.06));
          timecode!.textContent = `CUT ${formatTimecode(progress * 24)}`;
          slate!.style.opacity = String(1 - Math.min(1, progress * 12));
          if (progress > 0.55) releaseMarqueesAfterReveal();
        };
        context = gsap.context(() => {
          scrollTrigger = ScrollTrigger.create({
            trigger: stage,
            start: "top top",
            end: "+=80%",
            pin: true,
            scrub: 0.35,
            onUpdate: (trigger) => {
              renderTransition(trigger.progress);
            },
          });
          slate!.classList.add("is-transition-ready");
          scene!.classList.add("is-transition-ready");
          cutLine!.classList.add("is-transition-ready");
          renderTransition(scrollTrigger.progress);
          if (scrollTrigger.progress <= 0.55) {
            setIsMarqueeWaitingForReveal(true);
          }
          setIsMarqueeMotionEnabled(true);
        }, stage);
      } catch {
        scene!.style.clipPath = "none";
        slate!.hidden = true;
        cutLine!.hidden = true;
      }
    };

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        void initializeTransition();
      }
    }, { rootMargin: "100px" });
    observer.observe(stage);

    return () => {
      disposed = true;
      observer.disconnect();
      scrollTrigger?.kill();
      context?.revert();
    };
  }, [isTransitionManaged]);

  const isMarqueeMotionEnabledForRows = isTransitionManaged
    ? isManagedMarqueeMotionEnabled
    : isMarqueeMotionEnabled;
  const isMarqueePaused = isTransitionManaged
    ? isManagedMarqueePaused
    : isInternallyPaused;

  return (
    <section
      ref={stageRef}
      id="clients"
      className="client-testimonials-stage"
      aria-label="Client testimonials transition"
    >
      <div ref={sceneRef} className="client-testimonials-scene">
        <div className="client-testimonials-content">
          <div className="client-testimonials-heading-row">
            <div className="client-testimonials-title-group">
              <h2 id="client-testimonials-heading">Clients, in their words</h2>
              <span className="client-testimonials-sample-badge">Sample testimonials</span>
            </div>
            <button
              type="button"
              className="client-testimonials-motion-toggle"
              aria-pressed={isMarqueePaused}
              onClick={isTransitionManaged
                ? onMarqueePauseToggle
                : () => setIsInternallyPaused((paused) => !paused)}
            >
              {isMarqueePaused ? "Play" : "Pause"}
            </button>
          </div>
          <div className="client-testimonials-marquees" role="group" aria-label="Client testimonials, scrolling automatically">
            <TestimonialMarqueeRow
              testimonials={clientTestimonials}
              direction="left"
              durationSeconds={50}
              isPaused={isMarqueePaused}
              isMarqueeMotionEnabled={isMarqueeMotionEnabledForRows}
              isMarqueeWaitingForReveal={isMarqueeWaitingForReveal}
              rowLabel="First row of client testimonials"
            />
            <TestimonialMarqueeRow
              testimonials={getRotatedTestimonials()}
              direction="right"
              durationSeconds={50}
              isPaused={isMarqueePaused}
              isMarqueeMotionEnabled={isMarqueeMotionEnabledForRows}
              isMarqueeWaitingForReveal={isMarqueeWaitingForReveal}
              rowLabel="Second row of client testimonials"
            />
          </div>
        </div>
      </div>
      <div ref={slateRef} className="client-testimonials-slate">
        <span className="client-testimonials-scene-label">Scene 02 · Take 01</span>
        <p>What clients say</p>
      </div>
      <div ref={cutLineRef} className="client-testimonials-cut-line" aria-hidden="true">
        <span ref={cutTimecodeRef}>CUT {formatTimecode(0)}</span>
      </div>
    </section>
  );
}
