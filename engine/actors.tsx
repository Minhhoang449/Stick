import React from "react";
import { Figure, blinkAt, type FigureProps } from "./figure";
import { camera, ease, mix, reach } from "./motion";
export { Figure, Face, blinkAt, keys, pop } from "./figure";
export type { FigureProps, Mood } from "./figure";

export const poses = {
  offer: { armR: 45, elbowR: 55, headTilt: 7, mood: "happy" },
  brace: { armR: 86, elbowR: 18, armL: -60, headTilt: -12, mood: "worried" },
  float: {
    armL: -87,
    armR: 115,
    elbowR: -20,
    airborne: true,
    mood: "surprised",
  },
  think: { armR: -7, elbowR: -145, headTilt: 9, mood: "sly" },
  recoil: {
    armL: -45,
    armR: 134,
    sweat: 0.6,
    headTilt: -17,
    mood: "surprised",
  },
  relief: { armR: 22, elbowR: -90, headTilt: 6, mood: "happy" },
} satisfies Record<string, Partial<FigureProps>>;

// Right hand target in unscaled, unmirrored figure space relative to the feet.
// The kit adds gait swing during walks, so use a planted stance when gripping.
export function grip(x: number, y: number, bob = 0) {
  const shoulder = -272 - bob;
  const { joint, end } = reach([40, shoulder], [x, y], 62.4, 57.6);
  const angle = (dx: number, dy: number) =>
    (Math.atan2(dx, dy) * 180) / Math.PI;
  const armR = angle(joint[0] - 40, joint[1] - shoulder);
  return { armR, elbowR: angle(end[0] - joint[0], end[1] - joint[1]) - armR };
}

const badges = {
  k1: <path d="M-6 -22H16L4 -4H16L-10 25L-4 5H-16Z" fill="#ffda38" />,
  k2: (
    <path
      d="M-19 10L0 -14L19 10M-17 19H17"
      fill="none"
      stroke="#fff3cc"
      strokeWidth="6"
    />
  ),
  k3: (
    <path d="M0 -21L21 16H-21Z" fill="none" stroke="#67e8f9" strokeWidth="7" />
  ),
  k4: (
    <g fill="#ffe1a0" transform="rotate(-18)">
      <rect x="-15" y="-19" width="30" height="38" rx="4" />
      <path d="M-9 -9H9M-9 0H4" stroke="#90462e" strokeWidth="3" />
    </g>
  ),
  k5: <path d="M-20 -13H-6L0 -7H20V15H-20Z" fill="#fec767" />,
  k6: <rect x="-17" y="-10" width="34" height="20" rx="3" fill="#e1e8df" />,
};
type Channel = keyof typeof badges;
const wardrobe: Record<Channel, Partial<FigureProps>> = {
  k1: { hair: "tuft" },
  k2: {
    hair: "none",
    headwear: (
      <g>
        <path d="M-56 -33H56" stroke="#ac4b16" strokeWidth="15" />
        <circle
          cy="-37"
          r="14"
          fill="#fff599"
          stroke="#281d14"
          strokeWidth="5"
        />
      </g>
    ),
  },
  k3: { hair: "tuft", glasses: true },
  k4: {
    hair: "none",
    scarf: "#b67a43",
    headwear: (
      <g>
        <path
          d="M-58 -7 Q-68 -32 -52 -49 L-63 -51 L-35 -61 L-40 -73 L-13 -66 Q14 -85 46 -60 L58 -62 L52 -50 Q66 -34 59 -12 L47 -33 Q29 -33 14 -48 Q-2 -34 -26 -34 L-18 -44 Q-32 -33 -49 -32 Z"
          fill="#532b24"
          stroke="#181522"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M-10 -61 Q11 -74 34 -60 Q11 -65 -10 -55Z" fill="#a15636" />
      </g>
    ),
  },
  k5: {
    hair: "none",
    scarf: "#421979",
    headwear: (
      <path
        d="M-76 -36H76V-45H48L39 -81H-39L-48 -45H-76Z"
        fill="#332448"
        stroke="#84729e"
        strokeWidth="2.5"
      />
    ),
  },
  k6: {
    hair: "none",
    headwear: (
      <path
        d="M-63 -31Q-54 -89 37 -57L80 -30Z"
        fill="#475569"
        stroke="#182434"
        strokeWidth="5"
      />
    ),
  },
};
type HostProps = Omit<FigureProps, "coat"> & {
  brand: { id: string; palette: { coat: string } };
  frame: number;
  pose?: keyof typeof poses;
};
export function Host({ brand, frame, pose, ...p }: HostProps) {
  const id = brand.id as Channel;
  return (
    <Figure
      finish="painted"
      coat={brand.palette.coat}
      blink={blinkAt(frame)}
      badge={badges[id]}
      {...wardrobe[id]}
      {...(pose && poses[pose])}
      {...p}
    />
  );
}

export type Lens = [number, number, number, number?];
export function ShotCamera({
  from,
  to = from,
  progress,
  children,
}: {
  from: Lens;
  to?: Lens;
  progress: number;
  children: React.ReactNode;
}) {
  const at = (i: number) => mix(from[i] ?? 0, to[i] ?? 0, ease(progress));
  return <g transform={camera(at(0), at(1), at(2), at(3))}>{children}</g>;
}

export function Light({
  id,
  x,
  y,
  r,
  color = "#ffe1a6",
  power = 0.55,
}: {
  id: string;
  x: number;
  y: number;
  r: number;
  color?: string;
  power?: number;
}) {
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={id}>
          <stop stopColor={color} stopOpacity={power} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );
}
export function FloorShadow({
  x,
  y,
  height = 0,
  r = 72,
}: {
  x: number;
  y: number;
  height?: number;
  r?: number;
}) {
  return (
    <ellipse
      cx={x}
      cy={y}
      rx={r + height * 0.16}
      ry={r * 0.18}
      fill="#1d1025"
      opacity={0.35 / (1 + Math.max(0, height) * 0.009)}
    />
  );
}
