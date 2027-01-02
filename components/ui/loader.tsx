type LoaderProps = {
  title?: string;
  subtitle?: string;
};

// Each ring is a conic gradient, masked so only a thin circle shows.
const rings = [
  { arc: "transparent, currentColor 90deg, transparent 180deg", from: 50, to: 56, speed: "3s", opacity: 0.8 },
  { arc: "transparent, currentColor 120deg, transparent", from: 62, to: 72, speed: "2.5s", opacity: 1 },
  { arc: "transparent, currentColor 60deg, transparent 120deg", from: 80, to: 85, speed: "4s", opacity: 0.4, reverse: true },
];

export default function Loader({
  title = "Opening your estate",
  subtitle = "Getting today’s records",
}: LoaderProps) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-8 text-center">
      <div aria-hidden="true" className="relative size-32 text-primary">
        {rings.map((ring) => {
          const mask = `radial-gradient(circle closest-side, transparent ${ring.from}%, #000 ${ring.from + 1}%, #000 ${ring.to}%, transparent ${ring.to + 1}%)`;
          return (
            <div
              key={ring.speed}
              className="loader-ring absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(${ring.arc})`,
                mask,
                WebkitMask: mask,
                opacity: ring.opacity,
                animationName: "loader-ring-spin",
                animationDuration: ring.speed,
                animationTimingFunction: "linear",
                animationIterationCount: "infinite",
                animationDirection: ring.reverse ? "reverse" : "normal",
              }}
            />
          );
        })}
      </div>
      <div className="max-w-64 space-y-2">
        <p className="text-base font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}
