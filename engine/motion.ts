export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (x: number, a: number, b: number) =>
  a === b ? Number(x >= b) : clamp((x - a) / (b - a));
export const spring = (seconds: number, damping = 6, frequency = 11) =>
  1 -
  Math.exp(-damping * Math.max(0, seconds)) *
    Math.cos(frequency * Math.max(0, seconds));
export const arc = (seconds: number, v: number, gravity: number) =>
  v * seconds + 0.5 * gravity * seconds ** 2;
export const camera = (x: number, y: number, z = 1, roll = 0) =>
  "translate(960 540) rotate(" +
  roll +
  ") scale(" +
  z +
  ") translate(" +
  -x +
  " " +
  -y +
  ")";
export const parallax = (offset: number, depth: number) =>
  offset / (1 + Math.max(0, depth));
type Point = [number, number];
// Solve a shoulder/elbow/hand chain, projecting unreachable targets onto the reach circle.
export function reach(
  [x, y]: Point,
  [tx, ty]: Point,
  a: number,
  b: number,
  bend = 1,
) {
  if (!(a > 0 && b > 0)) throw Error("Positive lengths required");
  const angle = Math.atan2(ty - y, tx - x),
    d = Math.min(a + b, Math.max(Math.abs(a - b), Math.hypot(tx - x, ty - y)));
  const delta =
    d === 0
      ? Math.PI / 2
      : Math.acos(
          Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))),
        );
  return {
    joint: [
      x + a * Math.cos(angle + bend * delta),
      y + a * Math.sin(angle + bend * delta),
    ] as Point,
    end: [x + d * Math.cos(angle), y + d * Math.sin(angle)] as Point,
  };
}
