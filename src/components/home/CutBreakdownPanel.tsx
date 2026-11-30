import type { SelectedCut } from "../../data/selectedCuts";

/** Compact panel showing the selected cut's hook and pacing descriptions. */
interface CutBreakdownPanelProps {
  cut: SelectedCut;
}

export default function CutBreakdownPanel({ cut }: CutBreakdownPanelProps) {
  return (
    <div className="grid w-full max-w-[560px] grid-cols-1 gap-4 rounded-lg bg-[var(--surface)] p-4 sm:grid-cols-2">
      {/* Hook description */}
      <section>
        <h3 className="mb-1 text-sm font-medium text-[var(--ink-muted)]">Opening hook</h3>
        <p className="text-[var(--ink)]">{cut.hookDescription}</p>
      </section>

      {/* Pacing description */}
      <section>
        <h3 className="mb-1 text-sm font-medium text-[var(--ink-muted)]">Pacing</h3>
        <p className="text-[var(--ink)]">{cut.pacingDescription}</p>
      </section>
    </div>
  );
}
