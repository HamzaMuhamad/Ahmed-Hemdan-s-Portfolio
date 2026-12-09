import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import type { FeaturedVideo } from "../../data/featuredVideos";
import FeaturedVideoCard from "./FeaturedVideoCard";

interface FeaturedVideoMarqueeRowProps {
  featuredVideos: FeaturedVideo[];
  direction: "left" | "right";
  durationSeconds: number;
  isPaused: boolean;
  isMarqueeMotionEnabled: boolean;
  isMarqueeWaitingForReveal: boolean;
  rowLabel: string;
}

export default function FeaturedVideoMarqueeRow({
  featuredVideos,
  direction,
  durationSeconds,
  isPaused,
  isMarqueeMotionEnabled,
  isMarqueeWaitingForReveal,
  rowLabel,
}: FeaturedVideoMarqueeRowProps) {
  const featuredVideoMarqueeRowRef = useRef<HTMLDivElement>(null);
  const featuredVideoMarqueeTrackRef = useRef<HTMLDivElement>(null);
  const featuredVideoMarqueeSetRef = useRef<HTMLDivElement>(null);
  const sequenceRepeatCountRef = useRef(1);
  const dragStartPositionRef = useRef({ pointerX: 0, scrollLeft: 0 });
  const activePointerIdRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);
  const [sequenceRepeatCount, setSequenceRepeatCount] = useState(1);
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const featuredVideoSequenceKey = featuredVideos.map((featuredVideo) => featuredVideo.id).join("|");

  useLayoutEffect(() => {
    const featuredVideoMarqueeRow = featuredVideoMarqueeRowRef.current;
    const featuredVideoMarqueeSet = featuredVideoMarqueeSetRef.current;
    if (!featuredVideoMarqueeRow || !featuredVideoMarqueeSet) return;
    if (typeof ResizeObserver === "undefined") return;

    const updateSequenceRepeatCount = () => {
      const styles = window.getComputedStyle(featuredVideoMarqueeSet);
      const isVerticalLayout = styles.flexDirection === "column";
      const featuredVideoMarqueeViewportWidth = isVerticalLayout
        ? featuredVideoMarqueeRow.clientHeight
        : featuredVideoMarqueeRow.clientWidth;
      const marqueeSetWidthInPixels = isVerticalLayout
        ? featuredVideoMarqueeSet.getBoundingClientRect().height
        : featuredVideoMarqueeSet.getBoundingClientRect().width;
      if (featuredVideoMarqueeViewportWidth <= 0 || marqueeSetWidthInPixels <= 0) return;

      const columnGapInPixels = Number.parseFloat(isVerticalLayout ? styles.rowGap : styles.columnGap) || 0;
      const paddingRightInPixels = Number.parseFloat(isVerticalLayout ? styles.paddingBottom : styles.paddingRight) || 0;
      const currentSequenceRepeatCount = sequenceRepeatCountRef.current;
      const sequenceContentWidthInPixels = marqueeSetWidthInPixels - paddingRightInPixels;
      const oneSequenceWidthInPixels = (
        sequenceContentWidthInPixels
        - Math.max(0, currentSequenceRepeatCount - 1) * columnGapInPixels
      ) / currentSequenceRepeatCount;

      if (!Number.isFinite(oneSequenceWidthInPixels) || oneSequenceWidthInPixels <= 0) return;

      const requiredMarqueeSetWidthInPixels = featuredVideoMarqueeViewportWidth * 1.2;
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

    const featuredVideoMarqueeResizeObserver = new ResizeObserver(updateSequenceRepeatCount);
    featuredVideoMarqueeResizeObserver.observe(featuredVideoMarqueeRow);
    featuredVideoMarqueeResizeObserver.observe(featuredVideoMarqueeSet);
    updateSequenceRepeatCount();

    return () => featuredVideoMarqueeResizeObserver.disconnect();
  }, [featuredVideoSequenceKey]);

  const renderFeaturedVideoSetCards = (isDuplicateSet: boolean) =>
    Array.from({ length: sequenceRepeatCount }, (_, sequenceIndex) =>
      featuredVideos.map((featuredVideo) => (
        <FeaturedVideoCard
          key={`${featuredVideo.id}-${isDuplicateSet ? "duplicate" : "visible"}-${sequenceIndex}`}
          featuredVideo={featuredVideo}
          isHiddenFromAssistiveTech={isDuplicateSet || sequenceIndex > 0}
        />
      )),
    );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const marqueeRow = featuredVideoMarqueeRowRef.current;
    if (!marqueeRow) return;

    activePointerIdRef.current = event.pointerId;
    isDraggingRef.current = false;
    didDragRef.current = false;
    dragStartPositionRef.current = {
      pointerX: event.clientX,
      scrollLeft: marqueeRow.scrollLeft,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const marqueeRow = featuredVideoMarqueeRowRef.current;
    if (!marqueeRow || activePointerIdRef.current !== event.pointerId) return;

    const horizontalDistance =
      event.clientX - dragStartPositionRef.current.pointerX;
    if (!isDraggingRef.current && Math.abs(horizontalDistance) < 6) return;
    if (!isDraggingRef.current) {
      isDraggingRef.current = true;
      didDragRef.current = true;
      setIsUserInteracting(true);
      marqueeRow.setPointerCapture(event.pointerId);
    }

    marqueeRow.scrollLeft =
      dragStartPositionRef.current.scrollLeft - horizontalDistance;
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const marqueeRow = featuredVideoMarqueeRowRef.current;
    if (activePointerIdRef.current !== event.pointerId) return;

    if (marqueeRow?.hasPointerCapture(event.pointerId)) {
      marqueeRow.releasePointerCapture(event.pointerId);
    }
    activePointerIdRef.current = null;
    isDraggingRef.current = false;
    setIsUserInteracting(false);
  };

  const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!didDragRef.current) return;

    event.preventDefault();
    event.stopPropagation();
    didDragRef.current = false;
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    const marqueeRow = featuredVideoMarqueeRowRef.current;
    if (!marqueeRow || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    event.preventDefault();
    setIsUserInteracting(true);
    marqueeRow.scrollLeft += event.deltaY;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    const marqueeRow = featuredVideoMarqueeRowRef.current;
    if (!marqueeRow) return;

    event.preventDefault();
    setIsUserInteracting(true);
    marqueeRow.scrollLeft += event.key === "ArrowRight" ? 320 : -320;
    window.setTimeout(() => setIsUserInteracting(false), 1200);
  };

  return (
    <div
      ref={featuredVideoMarqueeRowRef}
      className={`featured-video-marquee-row featured-video-marquee-row--${direction}${isPaused ? " is-paused" : ""}${isMarqueeMotionEnabled ? " is-marquee-motion-enabled" : ""}${isMarqueeWaitingForReveal ? " is-marquee-waiting-for-reveal" : ""}${isUserInteracting ? " is-user-interacting" : ""}`}
      role="group"
      aria-label={rowLabel}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onClickCapture={handleClickCapture}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      style={{ "--featured-video-marquee-duration": `${durationSeconds}s` } as CSSProperties}
    >
      <div className="featured-video-marquee-track" ref={featuredVideoMarqueeTrackRef}>
        <div className="featured-video-marquee-set" ref={featuredVideoMarqueeSetRef}>
          {renderFeaturedVideoSetCards(false)}
        </div>
        <div className="featured-video-marquee-set" aria-hidden="true">
          {renderFeaturedVideoSetCards(true)}
        </div>
      </div>
    </div>
  );
}
