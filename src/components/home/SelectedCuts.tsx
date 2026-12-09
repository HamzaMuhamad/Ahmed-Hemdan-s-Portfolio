"use client";

import { selectedCuts } from "../../data/selectedCuts";
import CutMonitor from "./CutMonitor";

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
  const selectedCut = selectedCuts[0];

  if (!selectedCut) return null;

  return (
    <section
      id="next"
      className="selected-cuts-section"
      aria-labelledby="selected-cuts-heading"
    >
      <h2 id="selected-cuts-heading" className="selected-cuts-heading">
        Featured Cut
      </h2>

      <div className="selected-cuts-monitor-wrapper">
        <CutMonitor key={selectedCut.id} cut={selectedCut} />
      </div>

      {/* PLACEHOLDER: Remove this badge after the real client cut URL is supplied and verified. */}
      <p className="selected-cuts-placeholder-badge" aria-hidden="true">
        Sample data — not verified by client
      </p>
    </section>
  );
}
