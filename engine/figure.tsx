// Adapted from the MIT-licensed kit in assets/template. Offline drawing only.
import React from "react";
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (f: number, a: number, b: number) =>
  clamp01((f - a) / (b - a));
export const eio = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const eout = (t: number) => 1 - Math.pow(1 - t, 3);
export const eback = (t: number) => {
  const c1 = 1.7,
    c3 = c1 + 1;
  return t >= 1 ? 1 : 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const hex = (c: string) => [
  parseInt(c.slice(1, 3), 16),
  parseInt(c.slice(3, 5), 16),
  parseInt(c.slice(5, 7), 16),
];
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a),
    B = hex(b),
    k = clamp01(t);
  return (
    "#" +
    A.map((v, i) =>
      Math.round(lerp(v, B[i], k))
        .toString(16)
        .padStart(2, "0"),
    ).join("")
  );
};
// piecewise eased keyframes [frame, value]
export const keys = (f: number, K: [number, number][]) => {
  for (let k = 0; k < K.length - 1; k++)
    if (f <= K[k + 1][0])
      return lerp(K[k][1], K[k + 1][1], eio(ramp(f, K[k][0], K[k + 1][0])));
  return K[K.length - 1][1];
};
// a pop-in that overshoots a little (0 → 1)
export const pop = (f: number, at: number, dur = 10) =>
  eback(ramp(f, at, at + dur));

// ---------- the stick figure ----------
// Local space: origin = between the feet on the ground. Head radius 62, total height ~420 at scale 1.
// The look: a white circle head with a heavy ink outline, dot eyes, brows that carry the mood,
// single-line stick limbs, white mitten hands, chunky sneakers, ONE costume colour on the torso.
export const INK = "#16161d";
export const LINE = 7;
export type Mood =
  | "neutral"
  | "worried"
  | "sly"
  | "happy"
  | "surprised"
  | "sad";
export type FigureProps = {
  x: number;
  y: number;
  s?: number;
  facing?: 1 | -1;
  coat: string;
  coatDark?: string;
  walk?: number; // walk phase in radians (0 = standing)
  armL?: number;
  armR?: number; // arm angles in degrees from straight down (positive = forward)
  elbowL?: number;
  elbowR?: number; // extra bend at the elbow (degrees)
  mood?: Mood;
  look?: [number, number];
  blink?: number; // look: eye offset in px; blink 1 = open
  sweat?: number; // 0..1
  hair?: "tuft" | "bun" | "none";
  hairColor?: string;
  glasses?: boolean;
  scarf?: string;
  labCoat?: boolean;
  headTilt?: number;
  bob?: number;
  finish?: "classic" | "painted";
  keyLight?: {
    x: number;
    y: number;
    color: string;
    radius: number;
    power?: number;
  };
  smile?: number;
  blush?: number;
  browLift?: number;
  badge?: React.ReactNode;
  headwear?: React.ReactNode;
  airborne?: boolean;
  holdR?: React.ReactNode; // drawn at the right (front) hand, in hand-local space
};
const limb = (sx: number, sy: number, a: number, len: number, bend = 0) => {
  const r1 = (a * Math.PI) / 180,
    r2 = ((a + bend) * Math.PI) / 180;
  const ex = sx + Math.sin(r1) * len * 0.52,
    ey = sy + Math.cos(r1) * len * 0.52;
  const hx = ex + Math.sin(r2) * len * 0.48,
    hy = ey + Math.cos(r2) * len * 0.48;
  return { d: `M ${sx},${sy} L ${ex},${ey} L ${hx},${hy}`, hx, hy };
};
export const Face: React.FC<{
  mood: Mood;
  look: [number, number];
  blink: number;
  cy: number;
  painted?: boolean;
  blush?: number;
  smile?: number;
  browLift?: number;
}> = ({
  mood,
  look,
  blink,
  cy,
  painted,
  blush = 0.52,
  smile,
  browLift = 0,
}) => {
  const [lx, ly] = look;
  const ey = cy - 4 + ly;
  const eh = (mood === "surprised" ? 13 : 10) * blink;
  const brow = (side: -1 | 1) => {
    const bx = side * 22 + lx,
      by = cy - 30 + ly - browLift;
    // inner end = towards the nose
    const inner = {
      neutral: 0,
      worried: -9,
      sly: 7,
      happy: -3,
      surprised: -10,
      sad: -8,
    }[mood];
    const outer = {
      neutral: 0,
      worried: 5,
      sly: -4,
      happy: -3,
      surprised: -10,
      sad: 6,
    }[mood];
    return (
      <path
        d={`M ${bx - side * 12},${by + inner} L ${bx + side * 12},${by + outer}`}
        stroke={INK}
        strokeWidth={6}
        strokeLinecap="round"
      />
    );
  };
  const my = cy + 26 + ly * 0.6,
    mx = lx * 0.8;
  const mouth = {
    neutral: `M ${mx - 9},${my} L ${mx + 9},${my}`,
    worried: `M ${mx - 12},${my + 3} q 6,-6 12,0 q 6,6 12,0`,
    sly: `M ${mx - 12},${my + 2} Q ${mx + 2},${my + 8} ${mx + 14},${my - 4}`,
    happy: `M ${mx - 14},${my - 3} Q ${mx},${my + 14} ${mx + 14},${my - 3}`,
    surprised: "",
    sad: `M ${mx - 12},${my + 6} Q ${mx},${my - 6} ${mx + 12},${my + 6}`,
  }[mood];
  return (
    <g>
      {[-1, 1].map((side) => (
        <g key={side}>
          {painted && (
            <ellipse
              cx={side * 34 + lx * 0.6}
              cy={cy + 14}
              rx="9"
              ry="4.6"
              fill="#ee8973"
              opacity={blush}
            />
          )}
          <ellipse
            cx={side * 21 + lx}
            cy={ey}
            rx={6.5}
            ry={Math.max(1.5, eh)}
            fill={INK}
          />
          {painted && blink > 0.45 && (
            <circle
              cx={side * 21 + lx + 2}
              cy={ey - 3}
              r={2.1 * blink}
              fill="#fffcf7"
            />
          )}
        </g>
      ))}
      {brow(-1)}
      {brow(1)}
      {mood === "surprised" ? (
        <ellipse cx={mx} cy={my + 2} rx={8} ry={10} fill={INK} />
      ) : (
        <path
          d={
            smile == null ? mouth : `M ${mx - 13} ${my} q 13 ${18 * smile} 26 0`
          }
          stroke={INK}
          strokeWidth={5.5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};
export const Figure: React.FC<FigureProps> = (p) => {
  const uid = "actor" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const painted = p.finish === "painted";
  const s = p.s ?? 1,
    fc = p.facing ?? 1,
    w = p.walk ?? 0;
  const walking = p.walk !== undefined && p.walk !== 0;
  const bob = (p.bob ?? 0) + (walking ? Math.abs(Math.sin(w)) * 6 : 0);
  const hipY = -150 - bob,
    shY = -282 - bob,
    headY = (painted ? -371 : -352) - bob;
  const step = walking ? Math.sin(w) * 34 : 0;
  const lift = (ph: number) => (walking ? Math.max(0, Math.sin(ph)) * 14 : 0);
  const feet: [number, number][] = [
    [-20 - step, -10 - lift(w + Math.PI)],
    [20 + step, -10 - lift(w)],
  ];
  const armSwing = walking ? Math.sin(w) * 22 : 0;
  // angles: 0 = hanging straight down, positive = swung forward (towards where the figure faces)
  const aL = limb(
    -40,
    shY + 10,
    (p.armL ?? -10) + armSwing,
    120,
    p.elbowL ?? 0,
  );
  const aR = limb(40, shY + 10, (p.armR ?? 10) - armSwing, 120, p.elbowR ?? 0);
  const coat = p.labCoat ? "#f4f4f2" : p.coat;
  const blink = p.blink ?? 1;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${s * fc} ${s})`}>
      {painted && (
        <defs>
          <linearGradient id={uid + "cloth"} x1="0%" y1="0%" x2="35%" y2="100%">
            <stop stopColor={mix(coat, "#fff6df", 0.26)} />
            <stop offset=".52" stopColor={coat} />
            <stop offset="1" stopColor={mix(coat, "#101433", 0.43)} />
          </linearGradient>
          <radialGradient id={uid + "paper"} cx=".42" cy=".21" r=".84">
            <stop stopColor="#fffffd" />
            <stop offset=".68" stopColor="#fff7e9" />
            <stop offset="1" stopColor="#c2cce8" />
          </radialGradient>
        </defs>
      )}
      {!p.airborne && (
        <ellipse cx={0} cy={2} rx={70} ry={11} fill="#000" opacity={0.22} />
      )}
      {/* legs: single ink lines, sneakers */}
      {feet.map(([fx, fy], k) => (
        <g key={k}>
          <path
            d={`M ${k ? 14 : -14},${hipY} L ${fx},${fy - 6}`}
            stroke={INK}
            strokeWidth={9}
            strokeLinecap="round"
          />
          <path
            d={`M ${fx - 16},${fy + 4} q -2,-16 14,-16 l 10,0 q 20,2 22,16 z`}
            fill="#fbfbf8"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
        </g>
      ))}
      {/* back arm */}
      <path
        d={aL.d}
        stroke={INK}
        strokeWidth={9}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={aL.hx}
        cy={aL.hy}
        r={15}
        fill="#fbfbf8"
        stroke={INK}
        strokeWidth={5.5}
      />
      {/* torso: one costume colour */}
      <path
        d={`M ${-46},${shY} Q 0,${shY - 16} 46,${shY} L ${p.labCoat ? 62 : 56},${hipY + 6} Q 0,${hipY + 18} ${p.labCoat ? -62 : -56},${hipY + 6} Z`}
        fill={painted ? `url(#${uid}cloth)` : coat}
        stroke={INK}
        strokeWidth={LINE}
        strokeLinejoin="round"
      />
      {p.labCoat ? (
        <path
          d={`M 0,${shY - 8} L 0,${hipY + 12} M -18,${shY - 4} L 0,${shY + 34} L 18,${shY - 4}`}
          stroke={INK}
          strokeWidth={4}
          fill="none"
        />
      ) : (
        <path
          d={`M 0,${shY + 4} L 0,${hipY + 10}`}
          stroke={p.coatDark ?? mix(p.coat, "#000000", 0.35)}
          strokeWidth={4}
        />
      )}
      {!p.labCoat && (
        <path
          d={`M -30,${hipY - 34} l 20,0 M 10,${hipY - 34} l 20,0`}
          stroke={p.coatDark ?? mix(p.coat, "#000000", 0.35)}
          strokeWidth={4}
          strokeLinecap="round"
        />
      )}
      {painted && !p.labCoat && (
        <g>
          <path
            d={`M-44 ${shY + 6} Q-7 ${shY + 54} 45 ${shY + 6} L40 ${shY - 11} H-41 Z`}
            fill={mix(coat, "#0c143d", 0.46)}
          />
          <path
            d={`M-12 ${shY + 24}l-3 31 M10 ${shY + 24}l5 27`}
            stroke="#fff6e1"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>
      )}
      {p.scarf && (
        <path
          d={`M -38,${shY - 6} Q 0,${shY + 18} 38,${shY - 6} L 34,${shY + 10} Q 0,${shY + 32} -34,${shY + 10} Z M 18,${shY + 14} l 8,44 l 16,-4 l -10,-40`}
          fill={p.scarf}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      )}
      <g transform={`translate(0 ${shY + 69})`}>{p.badge}</g>
      {/* head */}
      <g
        transform={`rotate(${p.headTilt ?? 0} 0 ${headY + 50}) translate(0 ${headY}) scale(${painted ? 1.53 : 1}) translate(0 ${-headY})`}
      >
        {p.hair === "bun" && (
          <g>
            <circle
              cx={0}
              cy={headY - 66}
              r={26}
              fill={p.hairColor ?? "#b9b6b0"}
              stroke={INK}
              strokeWidth={LINE}
            />
          </g>
        )}
        <circle
          cx={0}
          cy={headY}
          r={62}
          fill={painted ? `url(#${uid}paper)` : "#fbfbf8"}
          stroke={INK}
          strokeWidth={LINE}
        />
        {painted && p.keyLight && (
          <Bounce
            light={p.keyLight}
            x={p.x}
            y={p.y + headY * s}
            cy={headY}
            facing={fc}
            tilt={p.headTilt ?? 0}
          />
        )}
        {p.hair === "bun" && (
          <path
            d={`M ${-60},${headY - 12} Q ${-56},${headY - 66} 0,${headY - 64} Q ${56},${headY - 66} ${60},${headY - 12} Q 30,${headY - 40} 0,${headY - 40} Q -30,${headY - 40} ${-60},${headY - 12} Z`}
            fill={p.hairColor ?? "#b9b6b0"}
            stroke={INK}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
        )}
        {painted && (p.hair ?? "tuft") === "tuft" ? (
          <path
            transform={`translate(0 ${headY})`}
            d="M-39 -51L-49 -73L-15 -60L-19 -79L20 -60L7 -55L-12 -50Z"
            fill={INK}
          />
        ) : (
          (p.hair ?? "tuft") === "tuft" && (
            <path
              d={`M -10,${headY - 60} q 2,-26 22,-24 q -16,6 -8,22`}
              fill="none"
              stroke={INK}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )
        )}
        <g transform={`translate(0 ${headY})`}>{p.headwear}</g>
        <Face
          painted={painted}
          smile={p.smile}
          blush={p.blush}
          browLift={p.browLift}
          mood={p.mood ?? "neutral"}
          look={p.look ?? [0, 0]}
          blink={blink}
          cy={headY + 6}
        />
        {p.glasses && (
          <g fill="none" stroke={INK} strokeWidth={4}>
            <circle
              cx={-21 + (p.look?.[0] ?? 0)}
              cy={headY + 2 + (p.look?.[1] ?? 0)}
              r={16}
            />
            <circle
              cx={21 + (p.look?.[0] ?? 0)}
              cy={headY + 2 + (p.look?.[1] ?? 0)}
              r={16}
            />
            <path
              d={`M ${-5 + (p.look?.[0] ?? 0)},${headY + 2 + (p.look?.[1] ?? 0)} l 10,0`}
            />
          </g>
        )}
        {(p.sweat ?? 0) > 0.01 && (
          <path
            d={`M 66,${headY - 34} q -12,18 0,24 q 12,-6 0,-24 z`}
            fill="#8fd0ff"
            stroke={INK}
            strokeWidth={4}
            opacity={p.sweat}
            transform={`translate(0 ${(1 - (p.sweat ?? 0)) * -10})`}
          />
        )}
      </g>
      {/* front arm + anything held */}
      <path
        d={aR.d}
        stroke={INK}
        strokeWidth={9}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {p.holdR && <g transform={`translate(${aR.hx} ${aR.hy})`}>{p.holdR}</g>}
      <circle
        cx={aR.hx}
        cy={aR.hy}
        r={15}
        fill="#fbfbf8"
        stroke={INK}
        strokeWidth={5.5}
      />
    </g>
  );
};
// natural blinking: returns 1 (open) most of the time, a 4-frame close every ~3.5 s
export const blinkAt = (f: number, seed = 0) => {
  const q = (f + seed * 41) % 104;
  return q < 4 ? Math.abs(Math.cos((q / 4) * Math.PI)) * 0.9 + 0.1 : 1;
};

function Bounce({
  light,
  x,
  y,
  cy,
  facing,
  tilt,
}: {
  light: NonNullable<FigureProps["keyLight"]>;
  x: number;
  y: number;
  cy: number;
  facing: number;
  tilt: number;
}) {
  const id = "bounce" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const dx = (light.x - x) * facing,
    dy = light.y - y;
  const theta = Math.atan2(dy, dx) - (tilt * Math.PI) / 180;
  const strength =
    clamp01(1 - Math.hypot(dx, dy) / Math.max(1, light.radius)) *
    (light.power ?? 0.85);
  return (
    <g opacity={clamp01(strength)}>
      <defs>
        <radialGradient
          id={id}
          cx={0.5 + 0.39 * Math.cos(theta)}
          cy={0.5 + 0.39 * Math.sin(theta)}
          r=".68"
        >
          <stop stopColor={light.color} />
          <stop offset="1" stopColor={light.color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cy={cy} r={58} fill={`url(#${id})`} />
    </g>
  );
}
