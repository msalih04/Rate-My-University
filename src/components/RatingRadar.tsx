import type { RatingBreakdown } from "@/lib/ratings";

const AXES: { key: keyof Omit<RatingBreakdown, "count">; label: string }[] = [
  { key: "overall", label: "Overall" },
  { key: "academics", label: "Academics" },
  { key: "careerSupport", label: "Career" },
  { key: "campusLife", label: "Campus" },
  { key: "value", label: "Value" },
];

const SIZE = 280;
const CENTER = SIZE / 2;
const RADIUS = 68;
const LABEL_RADIUS = RADIUS + 28;

function point(index: number, distance: number) {
  const deg = (360 / AXES.length) * index;
  const rad = (deg * Math.PI) / 180;
  return {
    x: CENTER + distance * Math.sin(rad),
    y: CENTER - distance * Math.cos(rad),
  };
}

function labelAnchor(x: number) {
  if (x > CENTER + 4) return "start";
  if (x < CENTER - 4) return "end";
  return "middle";
}

export function RatingRadar({ breakdown, color = "var(--color-brand)" }: { breakdown: RatingBreakdown; color?: string }) {
  const rings = [0.2, 0.4, 0.6, 0.8, 1];
  const dataPoints = AXES.map((axis, i) => point(i, (breakdown[axis.key] / 5) * RADIUS));
  const dataPath = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg
      role="img"
      aria-label={AXES.map((axis) => `${axis.label} ${breakdown[axis.key].toFixed(1)}`).join(", ")}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="w-full max-w-[280px] mx-auto"
      style={{ overflow: "visible" }}
    >
      {rings.map((r) => {
        const ringPoints = AXES.map((_, i) => point(i, r * RADIUS))
          .map((p) => `${p.x},${p.y}`)
          .join(" ");
        return <polygon key={r} points={ringPoints} fill="none" stroke="var(--color-border-c)" strokeWidth={1} />;
      })}

      {AXES.map((_, i) => {
        const outer = point(i, RADIUS);
        return (
          <line key={i} x1={CENTER} y1={CENTER} x2={outer.x} y2={outer.y} stroke="var(--color-border-c)" strokeWidth={1} />
        );
      })}

      <polygon points={dataPath} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={2} strokeLinejoin="round" />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />
      ))}

      {AXES.map((axis, i) => {
        const labelPos = point(i, LABEL_RADIUS);
        return (
          <text
            key={axis.key}
            x={labelPos.x}
            y={labelPos.y}
            textAnchor={labelAnchor(labelPos.x)}
            dominantBaseline="middle"
            className="fill-muted"
            style={{ fontSize: 10 }}
          >
            {axis.label} {breakdown[axis.key].toFixed(1)}
          </text>
        );
      })}
    </svg>
  );
}
