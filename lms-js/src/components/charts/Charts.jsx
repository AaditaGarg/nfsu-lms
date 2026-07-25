/**
 * Lightweight, dependency-free SVG charts using the design-system chart tokens.
 * Restrained styling - subtle gridlines, direct labels, one accent per series -
 * consistent in light and dark. Not a full charting lib; enough for the console.
 */
import { cn } from "@/components/ui/utils";

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"];

function niceMax(v) {
  if (v <= 0) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(v)));
  return Math.ceil(v / mag) * mag;
}

export function BarChart({ data, height = 220, color = "var(--chart-1)", format = (n) => n, className }) {
  const W = 600;
  const pad = { l: 48, r: 12, t: 12, b: 34 };
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  const iw = W - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const bw = (iw / data.length) * 0.6;
  const gap = (iw / data.length) * 0.4;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" className={cn("overflow-visible", className)} role="img">
      {ticks.map((t) => {
        const y = pad.t + ih - t * ih;
        return (
          <g key={t}>
            <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="var(--border)" strokeWidth="1" />
            <text x={pad.l - 8} y={y + 3} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">{format(Math.round(max * t))}</text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const h = (d.value / max) * ih;
        const x = pad.l + i * (bw + gap) + gap / 2;
        const y = pad.t + ih - h;
        return (
          <g key={d.label}>
            <rect x={x} y={y} width={bw} height={h} rx="3" fill={color} />
            <text x={x + bw / 2} y={height - pad.b + 16} textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({ data, height = 220, color = "var(--chart-1)", format = (n) => n, className }) {
  const W = 600;
  const pad = { l: 48, r: 12, t: 12, b: 34 };
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  const iw = W - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const x = (i) => pad.l + (i / (data.length - 1)) * iw;
  const y = (v) => pad.t + ih - (v / max) * ih;
  const line = data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(d.value)}`).join(" ");
  const area = `${line} L ${x(data.length - 1)} ${pad.t + ih} L ${x(0)} ${pad.t + ih} Z`;
  const ticks = [0, 0.5, 1];

  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" className={className} role="img">
      {ticks.map((t) => {
        const yy = pad.t + ih - t * ih;
        return (
          <g key={t}>
            <line x1={pad.l} y1={yy} x2={W - pad.r} y2={yy} stroke="var(--border)" strokeWidth="1" />
            <text x={pad.l - 8} y={yy + 3} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">{format(Math.round(max * t))}</text>
          </g>
        );
      })}
      <path d={area} fill={color} opacity="0.10" />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={d.label}>
          <circle cx={x(i)} cy={y(d.value)} r="3.5" fill="var(--card)" stroke={color} strokeWidth="2" />
          <text x={x(i)} y={height - pad.b + 16} textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">{d.label}</text>
        </g>
      ))}
    </svg>
  );
}

export function DonutChart({ data, size = 180, thickness = 26, centerLabel, centerValue }) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let offset = 0;

  return (
    <div className="flex items-center gap-5">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img">
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {data.map((d, i) => {
            const len = (d.value / total) * c;
            const seg = (
              <circle
                key={d.label}
                cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke={d.color || PALETTE[i % PALETTE.length]}
                strokeWidth={thickness}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return seg;
          })}
        </g>
        {centerValue != null && (
          <>
            <text x="50%" y="47%" textAnchor="middle" fontSize="20" fontWeight="600" fill="var(--foreground)">{centerValue}</text>
            <text x="50%" y="60%" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">{centerLabel}</text>
          </>
        )}
      </svg>
      <ul className="space-y-1.5">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2 text-sm">
            <span className="size-2.5 rounded-sm" style={{ background: d.color || PALETTE[i % PALETTE.length] }} />
            <span className="text-muted-foreground">{d.label}</span>
            <span className="ml-auto font-medium tabular-nums">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
