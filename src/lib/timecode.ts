// src/lib/timecode.ts
/** Utility functions for formatting video timecodes and calculating timeline positions */

/**
 * Convert a number of seconds to a timecode string.
 * Returns "MM:SS" for durations < 1 hour, otherwise "HH:MM:SS".
 */
export function formatTimecode(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/**
 * Given an index of a clip within the cuts array, return the percentage (0‑100)
 * position of the centre of that clip on the timeline.
 * Used for animating the playhead glide.
 */
export function getClipCenterPercentage(index: number, cuts: {durationSeconds: number}[]): number {
  if (index < 0 || index >= cuts.length) return 0;
  const totalDuration = cuts.reduce((sum, c) => sum + c.durationSeconds, 0);
  const before = cuts.slice(0, index).reduce((sum, c) => sum + c.durationSeconds, 0);
  const centre = before + cuts[index].durationSeconds / 2;
  return (centre / totalDuration) * 100;
}
