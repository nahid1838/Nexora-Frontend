// Small, dependency-free helpers shared by the admin analytics charts.

export const CATEGORY_COLORS = ["var(--accent)", "#f0657b", "#2faac4", "#e9a23b", "#9a6ae0", "#8f96b3"];
export const ROLE_COLORS = ["var(--accent)", "#2faac4", "#f0657b"];

export function shortMonth(month: string) {
  return new Date(month + "-01T00:00:00Z").toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
}

export function longMonth(month: string) {
  return new Date(month + "-01T00:00:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function formatCount(value: number) {
  return value.toLocaleString("en-US");
}

export function formatPercent(value: number) {
  const rounded = Math.round(value * 10) / 10;
  if (value > 0 && rounded === 0) return "<0.1%";
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%";
}

// Axis ticks only: keeps long currency values readable. Tooltips use price().
export function compactPrice(poisha: number) {
  return "৳" + new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(poisha / 100);
}

export function niceScale(max: number, intervals = 4) {
  if (!Number.isFinite(max) || max <= 0) return { max: 4, step: 1, ticks: [0, 1, 2, 3, 4] };
  const rough = max / intervals;
  const power = Math.pow(10, Math.floor(Math.log10(rough)));
  const factor = [1, 2, 2.5, 5, 10].find(candidate => candidate * power >= rough) ?? 10;
  const step = Math.max(1, Math.round(factor * power));
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let value = 0; value <= top; value += step) ticks.push(value);
  return { max: top, step, ticks };
}

export type Point = { x: number; y: number };

// Horizontal-tangent cubic curve: smooth without overshooting below the baseline.
export function smoothLinePath(points: Point[]) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 0; index < points.length - 1; index++) {
    const current = points[index];
    const next = points[index + 1];
    const middle = (current.x + next.x) / 2;
    path += ` C ${middle} ${current.y}, ${middle} ${next.y}, ${next.x} ${next.y}`;
  }
  return path;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
