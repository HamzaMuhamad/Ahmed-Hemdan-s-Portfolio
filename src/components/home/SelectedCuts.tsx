"use client";

import { useState, useEffect, useRef, type KeyboardEvent } from "react";
import { selectedCuts, type SelectedCut } from "../../data/selectedCuts";
import CutMonitor from "./CutMonitor";
import CutTimeline from "./CutTimeline";
import CutBreakdownPanel from "./CutBreakdownPanel";

/**
 * Selected Cuts section.
 *
 * Positioning note:
 *   This section uses a large negative margin-top (via .selected-cuts-section-offset
 *   in globals.css) so it sits directly behind the hero stage. When the hero's
 *   iris animation finishes and visibility:"hidden" fires, this section is already
 *   in the correct viewport position — no layout jump.
 *
 *   The iris inside HeroIrisSection already clips-and-reveals a copy of this
 *   content, so no extra entrance animation is needed here.
 *
 * PLACEHOLDER: all data values are sample – replace with real client content.
 */
export default function SelectedCuts() {
  const [selectedCutIndex, setSelectedCutIndex] = useState<number>(0);
  const selectedCut: SelectedCut = selectedCuts[selectedCutIndex] ?? selectedCuts[0];

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSelectedCutIndex((previousIndex) => (previousIndex + 1) % selectedCuts.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSelectedCutIndex((previousIndex) => (previousIndex - 1 + selectedCuts.length) % selectedCuts.length);
    }
  };

  // Screen-reader announcement for selected cut changes
  const ariaLiveRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ariaLiveRef.current) {
      ariaLiveRef.current.textContent = `${selectedCut.brandName} ${selectedCut.adFormat} selected`;
    }
  }, [selectedCut]);

  return (
    <section
      id="next"
      className="selected-cuts-section"
      aria-labelledby="selected-cuts-heading"
      onKeyDown={handleKeyDown}
    >
      {/* Section heading */}
      <h2 id="selected-cuts-heading" className="selected-cuts-heading">
        Selected cuts
      </h2>

      {/* Side-by-side final and raw video comparison */}
      <div className="selected-cuts-monitor-wrapper">
        <CutMonitor
          key={selectedCut.id}
          cut={selectedCut}
        />
      </div>

      <CutBreakdownPanel cut={selectedCut} />

      {/* Timeline */}
      <div className="selected-cuts-timeline-wrapper">
        <CutTimeline
          cuts={selectedCuts}
          selectedIndex={selectedCutIndex}
          onSelect={setSelectedCutIndex}
        />
      </div>

      {/* PLACEHOLDER: Remove this badge once all data is verified real */}
      <p className="selected-cuts-placeholder-badge" aria-hidden="true">
        Sample data — not verified by client
      </p>

      {/* ARIA live region */}
      <div
        ref={ariaLiveRef}
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      />
    </section>
  );
}
