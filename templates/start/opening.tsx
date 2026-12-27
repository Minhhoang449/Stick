import React from "react";
import {
  Host,
  Light,
  Air,
  Plane,
  Penumbra,
  Grade,
  ease,
  mix,
  SurfacePaint,
  type SceneProps,
  type Lens,
} from "../../engine/stage";

// Change film.json for timing and blocking. Draw custom props or locations here.
type Pair = [number, number];
type Settings = {
  from: Lens;
  to: Lens;
  background: string;
  floor: string;
  actor: [number, number, number];
  target: Pair;
  destination: Pair;
  light: string;
  path: string;
  weather: React.ComponentProps<typeof Air>["kind"];
  mood: React.ComponentProps<typeof Host>["mood"];
  pose: React.ComponentProps<typeof Host>["pose"];
};
export default function Opening({
  brand,
  shot,
  progress,
  frame,
  fps,
}: SceneProps) {
  const s = shot as typeof shot & Settings;
  const required = { actor: 3, from: 3, to: 3, target: 2, destination: 2 };
  for (const [field, min] of Object.entries(required)) {
    const values = shot[field];
    if (
      !Array.isArray(values) ||
      values.length < min ||
      !values.every(Number.isFinite)
    ) {
      throw Error(
        shot.id +
          " • film.json: " +
          field +
          " needs at least " +
          min +
          " numbers. See docs/QUICK.md.",
      );
    }
  }
  const [x, y, scale] = s.actor;
  const time = frame / fps;
  const p = ease(progress);
  const px = mix(s.target[0], s.destination[0], p);
  const py = mix(s.target[1], s.destination[1], p);
  const move = { from: s.from, to: s.to, progress };
  const direction = px < x ? -1 : 1;
  return (
    <svg width="1920" height="1080">
      <Grade tint={s.light} amount={0.035}>
        <rect width="1920" height="1080" fill={s.background} />
        <Plane {...move} depth={0.4}>
          {/* SET: replace these windows with a place specific to this story. */}
          <Light id="sky" x={1150} y={500} r={1200} color={brand.palette.to} />
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <g key={n} transform={`translate(${n * 388 - 140} 124)`}>
              <rect
                width="324"
                height="660"
                rx="158"
                fill={brand.palette.to}
                opacity=".74"
              />
              <path
                d="M162 0V660M0 300H324"
                stroke={s.background}
                strokeWidth="18"
              />
            </g>
          ))}
        </Plane>
        <Plane {...move}>
          <rect x="-640" y="796" width="3200" height="1100" fill={s.floor} />
          <Penumbra foot={[x, y]} source={[px, py]} height={scale * 400} />
          <Host
            brand={brand}
            frame={frame + 11}
            airborne
            x={x}
            y={y}
            s={scale}
            pose={s.pose}
            mood={s.mood}
            facing={direction}
            headTilt={6 - 12 * p}
            look={[7, Math.max(-7, Math.min(7, (py - y + 371 * scale) / 42))]}
            keyLight={{ x: px, y: py, radius: 1170, color: s.light }}
          />
          <Light id="propHalo" x={px} y={py} r={340} color={s.light} />
          <SurfacePaint id="propPaint" kind="metal" base={s.light} />
          {/* PROP: change path or replace the group with an original drawing. */}
          <g transform={`translate(${px} ${py}) rotate(${p * 18 - 9})`}>
            <path
              d={s.path}
              fill="url(#propPaint)"
              stroke={s.light}
              strokeWidth="6"
            />
          </g>
        </Plane>
        <Air kind={s.weather} time={time} color={s.light} count={24} />
      </Grade>
    </svg>
  );
}
