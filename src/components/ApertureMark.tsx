const BLADES = [0, 60, 120, 180, 240, 300];

export function polarPoint(angleDeg: number, radius: number): string {
  const rad = (angleDeg * Math.PI) / 180;
  return `${(50 + radius * Math.sin(rad)).toFixed(1)} ${(50 - radius * Math.cos(rad)).toFixed(1)}`;
}

export function ApertureMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth={7}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="46" />
      {BLADES.map((angle) => (
        <path
          key={angle}
          d={`M${polarPoint(angle, 46)}L${polarPoint(angle + 120, 20)}`}
        />
      ))}
    </svg>
  );
}
