import React from "react";
import { camera, clamp, ease, mix } from "./motion";
import type { Lens } from "./actors";
type Children = { children: React.ReactNode };
type Point = [number, number];
const unique = (id: string) => "film" + id.replace(/[^a-z0-9]/gi, "");

// Focus and framing are in world and screen coordinates respectively.
export function frameSubject(
  focus: Point,
  zoom: number,
  at: Point = [960, 540],
  roll = 0,
): Lens {
  const angle = (roll * Math.PI) / 180;
  const dx = (960 - at[0]) / zoom,
    dy = (540 - at[1]) / zoom;
  return [
    focus[0] + dx * Math.cos(angle) + dy * Math.sin(angle),
    focus[1] + dy * Math.cos(angle) - dx * Math.sin(angle),
    zoom,
    roll,
  ];
}
type Move = { from: Lens; to?: Lens; progress: number };
export function Plane({
  from,
  to = from,
  progress,
  depth = 1,
  softness = 0,
  children,
}: Move & Children & { depth?: number; softness?: number }) {
  const u = ease(progress);
  const at = (i: number) => mix(from[i] ?? 0, to[i] ?? 0, u);
  const z = 1 + (at(2) - 1) * depth;
  return (
    <g
      transform={camera(
        mix(960, at(0), depth),
        mix(540, at(1), depth),
        Math.max(0.01, z),
        at(3),
      )}
      style={softness > 0 ? { filter: `blur(${softness}px)` } : undefined}
    >
      {children}
    </g>
  );
}

export function SurfacePaint({
  id,
  kind,
  base,
  highlight = "#fff2ce",
  shadow = "#101832",
  angle = 25,
}: {
  id: string;
  kind: "glass" | "metal" | "paper" | "cloth";
  base: string;
  highlight?: string;
  shadow?: string;
  angle?: number;
}) {
  const stops: Record<typeof kind, [number, string, number][]> = {
    glass: [
      [0, highlight, 0.75],
      [0.27, base, 0.4],
      [0.32, highlight, 0.82],
      [0.38, base, 0.28],
      [0.92, base, 0.62],
      [1, highlight, 0.9],
    ],
    metal: [
      [0, shadow, 1],
      [0.28, base, 1],
      [0.45, highlight, 1],
      [0.55, base, 1],
      [0.83, shadow, 1],
      [1, base, 1],
    ],
    cloth: [
      [0, highlight, 1],
      [0.18, base, 1],
      [0.63, base, 1],
      [1, shadow, 1],
    ],
    paper: [
      [0, highlight, 1],
      [0.58, base, 1],
      [1, shadow, 1],
    ],
  };
  return (
    <defs>
      <linearGradient id={id} gradientTransform={`rotate(${angle} .5 .5)`}>
        {stops[kind].map(([offset, color, opacity]) => (
          <stop
            key={offset}
            offset={offset}
            stopColor={color}
            stopOpacity={opacity}
          />
        ))}
      </linearGradient>
    </defs>
  );
}

export function Penumbra({
  foot,
  source,
  height,
  width = 85,
  opacity = 0.42,
}: {
  foot: Point;
  source: Point;
  height: number;
  width?: number;
  opacity?: number;
}) {
  const id = unique(React.useId());
  const theta = Math.atan2(foot[1] - source[1], foot[0] - source[0]);
  const reach = height * 0.48;
  return (
    <g
      transform={`translate(${foot[0]} ${foot[1]}) scale(1 .38) rotate(${(theta * 180) / Math.PI})`}
    >
      <defs>
        <radialGradient id={id}>
          <stop stopColor="#0a081f" stopOpacity={opacity} />
          <stop offset="1" stopColor="#0a081f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx={reach * 0.45}
        rx={width + reach * 0.6}
        ry={width}
        fill={`url(#${id})`}
      />
    </g>
  );
}

const fraction = (n: number) => n - Math.floor(n);
export function Air({
  kind,
  time,
  count = 32,
  color = "#ffefaf",
  seed = 1,
  strength = 1,
}: {
  kind: "rain" | "dust" | "bokeh" | "fog" | "snow";
  time: number;
  count?: number;
  color?: string;
  seed?: number;
  strength?: number;
}) {
  const id = unique(React.useId());
  return (
    <g opacity={clamp(strength)} pointerEvents="none">
      <defs>
        <radialGradient id={id}>
          <stop stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: count }, (_, i) => {
        const n = i + seed * 31;
        const r = fraction(Math.sin(n * 13.97) * 18374);
        const speed =
          kind === "rain"
            ? 1.18
            : kind === "snow"
              ? 0.12
              : kind === "fog"
                ? 0
                : -0.015;
        const y = 1400 * fraction(n * 0.618 + time * speed * (0.65 + r)) - 160;
        const x =
          2600 *
            fraction(n * 0.7131 + time * (kind === "rain" ? -0.122 : 0.011)) -
          340 +
          22 * Math.sin(time + n);
        if (kind === "rain")
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x - 8}
              y2={y + 43}
              stroke={color}
              strokeWidth={1 + 2 * r}
              opacity={0.08 + 0.33 * r}
            />
          );
        const size =
          kind === "fog" ? 510 : kind === "bokeh" ? 14 + 51 * r : 2 + 4 * r;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={size}
            ry={kind === "fog" ? 102 : size}
            opacity={
              (kind === "fog" ? 0.13 : kind === "bokeh" ? 0.28 : 0.68) *
              (0.6 + 0.4 * Math.sin(n + time))
            }
            fill={kind === "fog" || kind === "bokeh" ? `url(#${id})` : color}
          />
        );
      })}
    </g>
  );
}

// Place after world layers, before captions. Interpolate the grade per beat.
export function Grade({
  tint = "#ef9961",
  amount = 0.08,
  vignette = 0.38,
  saturation = 1,
  contrast = 1,
  children,
}: Children & {
  tint?: string;
  amount?: number;
  vignette?: number;
  saturation?: number;
  contrast?: number;
}) {
  const id = unique(React.useId());
  return (
    <g>
      <g style={{ filter: `saturate(${saturation}) contrast(${contrast})` }}>
        {children}
      </g>
      <defs>
        <radialGradient id={id} r=".72">
          <stop offset=".35" stopColor="#060924" stopOpacity="0" />
          <stop offset="1" stopColor="#060924" stopOpacity={clamp(vignette)} />
        </radialGradient>
      </defs>
      <rect width="1920" height="1080" fill={tint} opacity={clamp(amount)} />
      <rect width="1920" height="1080" fill={`url(#${id})`} />
    </g>
  );
}
