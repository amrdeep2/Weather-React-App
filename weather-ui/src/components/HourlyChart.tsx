import type { HourlyPoint } from "../api/openMeteo";

function formatHour(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function HourlyChart({ points }: { points: HourlyPoint[] }) {
  const w = 900;
  const h = 220;
  const pad = 24;

  const temps = points.map((p) => p.tempC);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const range = Math.max(1, max - min);

  const xStep = (w - pad * 2) / Math.max(1, points.length - 1);

  const toX = (i: number) => pad + i * xStep;
  const toY = (t: number) => pad + (h - pad * 2) * (1 - (t - min) / range);

  const polyline = points
    .map((p, i) => `${toX(i)},${toY(p.tempC)}`)
    .join(" ");

  // show 6 time labels
  const labelCount = 6;
  const labelEvery = Math.max(1, Math.floor(points.length / labelCount));

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", minWidth: 600, display: "block" }}>
        {/* background */}
        <rect x="0" y="0" width={w} height={h} rx="18" ry="18" fill="white" stroke="#e7e7e7" />

        {/* grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((v) => {
          const y = pad + (h - pad * 2) * v;
          return <line key={v} x1={pad} x2={w - pad} y1={y} y2={y} stroke="#f0f0f0" />;
        })}

        {/* line */}
        <polyline fill="none" stroke="black" strokeWidth="3" points={polyline} />

        {/* dots */}
        {points.map((p, i) => (
          <circle key={p.time} cx={toX(i)} cy={toY(p.tempC)} r="3.5" fill="black" />
        ))}

        {/* min/max text */}
        <text x={pad} y={18} fontSize="12" fill="#555">
          Min {min.toFixed(1)}°C • Max {max.toFixed(1)}°C
        </text>

        {/* time labels */}
        {points.map((p, i) => {
          if (i % labelEvery !== 0) return null;
          return (
            <text key={p.time + "-lbl"} x={toX(i)} y={h - 10} fontSize="12" fill="#666" textAnchor="middle">
              {formatHour(p.time)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
