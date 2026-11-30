import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { ClientTestimonial } from "../../data/clientTestimonials";
import TestimonialCard from "./TestimonialCard";

interface TestimonialMarqueeRowProps {
  testimonials: ClientTestimonial[];
  direction: "left" | "right";
  durationSeconds: number;
  isPaused: boolean;
  isMarqueeMotionEnabled: boolean;
  isMarqueeWaitingForReveal: boolean;
  rowLabel: string;
}

export default function TestimonialMarqueeRow({
  testimonials,
  direction,
  durationSeconds,
  isPaused,
  isMarqueeMotionEnabled,
  isMarqueeWaitingForReveal,
  rowLabel,
}: TestimonialMarqueeRowProps) {
  const testimonialMarqueeRowRef = useRef<HTMLDivElement>(null);
  const testimonialMarqueeTrackRef = useRef<HTMLDivElement>(null);
  const testimonialMarqueeSetRef = useRef<HTMLDivElement>(null);
  const sequenceRepeatCountRef = useRef(1);
  const [sequenceRepeatCount, setSequenceRepeatCount] = useState(1);
  const testimonialSequenceKey = testimonials.map((testimonial) => testimonial.id).join("|");

  useLayoutEffect(() => {
    const testimonialMarqueeRow = testimonialMarqueeRowRef.current;
    const testimonialMarqueeSet = testimonialMarqueeSetRef.current;
    if (!testimonialMarqueeRow || !testimonialMarqueeSet) return;
    if (typeof ResizeObserver === "undefined") return;

    const updateSequenceRepeatCount = () => {
      const styles = window.getComputedStyle(testimonialMarqueeSet);
      const isVerticalLayout = styles.flexDirection === "column";
      const testimonialMarqueeViewportWidth = isVerticalLayout
        ? testimonialMarqueeRow.clientHeight
        : testimonialMarqueeRow.clientWidth;
      const marqueeSetWidthInPixels = isVerticalLayout
        ? testimonialMarqueeSet.getBoundingClientRect().height
        : testimonialMarqueeSet.getBoundingClientRect().width;
      if (testimonialMarqueeViewportWidth <= 0 || marqueeSetWidthInPixels <= 0) return;

      const columnGapInPixels = Number.parseFloat(isVerticalLayout ? styles.rowGap : styles.columnGap) || 0;
      const paddingRightInPixels = Number.parseFloat(isVerticalLayout ? styles.paddingBottom : styles.paddingRight) || 0;
      const currentSequenceRepeatCount = sequenceRepeatCountRef.current;
      const sequenceContentWidthInPixels = marqueeSetWidthInPixels - paddingRightInPixels;
      const oneSequenceWidthInPixels = (
        sequenceContentWidthInPixels
        - Math.max(0, currentSequenceRepeatCount - 1) * columnGapInPixels
      ) / currentSequenceRepeatCount;

      if (!Number.isFinite(oneSequenceWidthInPixels) || oneSequenceWidthInPixels <= 0) return;

      const requiredMarqueeSetWidthInPixels = testimonialMarqueeViewportWidth * 1.2;
      let nextSequenceRepeatCount = 1;
      let nextMarqueeSetWidthInPixels = oneSequenceWidthInPixels + paddingRightInPixels;
      const maximumSequenceRepeatCount = 8;

      while (
        nextMarqueeSetWidthInPixels < requiredMarqueeSetWidthInPixels
        && nextSequenceRepeatCount < maximumSequenceRepeatCount
      ) {
        nextSequenceRepeatCount += 1;
        nextMarqueeSetWidthInPixels = (
          nextSequenceRepeatCount * oneSequenceWidthInPixels
          + (nextSequenceRepeatCount - 1) * columnGapInPixels
          + paddingRightInPixels
        );
      }

      if (nextSequenceRepeatCount === currentSequenceRepeatCount) return;
      sequenceRepeatCountRef.current = nextSequenceRepeatCount;
      setSequenceRepeatCount(nextSequenceRepeatCount);
    };

    const testimonialMarqueeResizeObserver = new ResizeObserver(updateSequenceRepeatCount);
    testimonialMarqueeResizeObserver.observe(testimonialMarqueeRow);
    testimonialMarqueeResizeObserver.observe(testimonialMarqueeSet);
    updateSequenceRepeatCount();

    return () => testimonialMarqueeResizeObserver.disconnect();
  }, [testimonialSequenceKey]);

  const renderTestimonialSetCards = (isDuplicateSet: boolean) =>
    Array.from({ length: sequenceRepeatCount }, (_, sequenceIndex) =>
      testimonials.map((testimonial) => (
        <TestimonialCard
          key={`${testimonial.id}-${isDuplicateSet ? "duplicate" : "visible"}-${sequenceIndex}`}
          testimonial={testimonial}
          isHiddenFromAssistiveTech={isDuplicateSet || sequenceIndex > 0}
        />
      )),
    );

  return (
    <div
      ref={testimonialMarqueeRowRef}
      className={`testimonial-marquee-row testimonial-marquee-row--${direction}${isPaused ? " is-paused" : ""}${isMarqueeMotionEnabled ? " is-marquee-motion-enabled" : ""}${isMarqueeWaitingForReveal ? " is-marquee-waiting-for-reveal" : ""}`}
      role="group"
      aria-label={rowLabel}
      style={{ "--testimonial-marquee-duration": `${durationSeconds}s` } as CSSProperties}
    >
      <div className="testimonial-marquee-track" ref={testimonialMarqueeTrackRef}>
        <div className="testimonial-marquee-set" ref={testimonialMarqueeSetRef}>
          {renderTestimonialSetCards(false)}
        </div>
        <div className="testimonial-marquee-set" aria-hidden="true">
          {renderTestimonialSetCards(true)}
        </div>
      </div>
    </div>
  );
}
