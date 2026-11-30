import { useEffect, useRef, type KeyboardEvent } from "react";
import Image from "next/image";
import type { SelectedCut } from "../../data/selectedCuts";
import { getClipCenterPercentage } from "../../lib/timecode";
import { withBasePath } from "@/lib/siteConfig";

/**
 * Bottom timeline – one clickable button per cut, proportional to durationSeconds.
 * The raspberry playhead glides to the selected clip's centre.
 * PLACEHOLDER: thumbnailImagePath values are sample paths; replace with real images.
 */
interface CutTimelineProps {
  cuts: SelectedCut[];
  selectedIndex: number;
  onSelect: (idx: number) => void;
}

export default function CutTimeline({
  cuts,
  selectedIndex,
  onSelect,
}: CutTimelineProps) {
  const playheadRef = useRef<HTMLDivElement>(null);

  // Animate the playhead to the centre of the selected clip
  useEffect(() => {
    if (!playheadRef.current || cuts.length === 0) return;
    const targetPercent = getClipCenterPercentage(selectedIndex, cuts);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      playheadRef.current.style.left = `${targetPercent}%`;
      return;
    }

    // Lazy-load GSAP only when this timeline is first interacted with
    import("gsap").then(({ gsap }) => {
      const playheadElement = playheadRef.current;
      if (!playheadElement) return;

      gsap.to(playheadElement, {
        left: `${targetPercent}%`,
        duration: 0.55,
        ease: "power2.out",
      });
    });
  }, [selectedIndex, cuts]);

  // Keyboard navigation within the timeline
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onSelect((selectedIndex + 1) % cuts.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onSelect((selectedIndex - 1 + cuts.length) % cuts.length);
    }
  };

  if (cuts.length === 0) return null;

  return (
    <div
      className="relative mt-4 h-14 select-none"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="listbox"
      aria-label="Video cuts timeline"
    >
      {/* Raspberry playhead line */}
      <div
        ref={playheadRef}
        className="absolute top-0 bottom-0 w-0.5 bg-[var(--rasp)] pointer-events-none z-10"
        style={{ left: `${getClipCenterPercentage(selectedIndex, cuts)}%` }}
        aria-hidden="true"
      />

      {/* Clip buttons */}
      <div className="flex h-full gap-1">
        {cuts.map((cut, idx) => {
          const isSelected = idx === selectedIndex;

          return (
            <button
              key={cut.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              tabIndex={0}
              onClick={() => onSelect(idx)}
              className={[
                "relative flex-shrink-0 rounded overflow-hidden transition-opacity",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--rasp)] focus-visible:outline-offset-2",
                isSelected ? "ring-2 ring-[var(--ink)] ring-offset-1" : "",
              ].join(" ")}
              style={{
                flexBasis: 0,
                flexGrow: cut.durationSeconds,
              }}
              aria-label={`${cut.brandName} ${cut.adFormat}, ${cut.durationSeconds} seconds`}
            >
              {/* Thumbnail */}
              <Image
                src={withBasePath(cut.thumbnailImagePath)}
                alt={cut.thumbnailAltText}
                fill
                className="object-cover"
                sizes="(max-width: 720px) 20vw, 10vw"
              />

              {/* Brand name label */}
              <span className="absolute bottom-1 right-1 text-[10px] font-medium text-[var(--on-rasp)] bg-[var(--rasp)] px-1 rounded leading-tight">
                {cut.brandName}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
