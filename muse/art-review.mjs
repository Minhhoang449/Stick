import { selectTree } from "./memory.mjs";
import { reference } from "./preflight.mjs";
import { ff, resolve } from "./core.mjs";
// Compare spatial separation and edge density, leaving palette and mood to the director.
const width = 96,
  height = 54,
  size = width * height;
export function measureArt(frame) {
  if (frame.length !== size) throw Error("Incomplete visual reference frame");
  let edges = 0,
    total = 0;
  const cells = [];
  // Omit subtitle and letterbox margins. Average local contrast in 12x10 tiles.
  for (let y = 4; y < 44; y += 10)
    for (let x = 0; x < width; x += 12) {
      let sum = 0,
        squares = 0;
      for (let row = y; row < y + 10; row++)
        for (let col = x; col < x + 12; col++) {
          const k = row * width + col;
          const luma = frame[k];
          sum += luma;
          squares += luma * luma;
          if (
            col + 1 < width &&
            Math.max(
              Math.abs(luma - frame[k + 1]),
              Math.abs(luma - frame[k + width]),
            ) > 25
          )
            edges++;
          total++;
        }
      cells.push(Math.sqrt(Math.max(0, squares / 120 - (sum / 120) ** 2)));
    }
  cells.sort((a, b) => a - b);
  return {
    separation: +(cells[29] - cells[8]).toFixed(2),
    edges: +(edges / total).toFixed(4),
  };
}

const filter = "scale=96:54:flags=area,format=gray";
export function sampleFrames(s) {
  return [
    ...new Set(
      [0.1, 0.5, 0.9].map(
        (t) => s.start + Math.floor((s.frames - 1) * t + 0.5),
      ),
    ),
  ];
}
function delta(a, b, outer = false) {
  let sum = 0,
    count = 0;
  for (let y = 5; y < 44; y++)
    for (let x = 0; x < width; x++) {
      if (outer && x >= 19 && x < 77 && y > 12) continue;
      const k = y * width + x;
      sum += Math.abs(a[k] - b[k]);
      count++;
    }
  return +(sum / count).toFixed(2);
}
export function analyzeShot(s, pics, fps, minSeparation, maxEdges) {
  const shot = s.chapter + "/" + s.id;
  const frames = sampleFrames(s);
  const samples = pics.map((p, i) => ({
    frame: frames[i],
    second: frames[i] / fps,
    ...measureArt(p),
  }));
  const flags = [];
  const warn = (detail, at = samples[0]) =>
    flags.push({ shot, second: at.second, detail });
  const changes = pics.slice(1).map((p, i) => delta(pics[i], p));
  const borderChanges = pics.slice(1).map((p, i) => delta(pics[i], p, true));
  if (!s.holdReason) {
    const soft = samples.find((m) => m.separation < minSeparation * 0.55);
    const dense = samples.find((m) => m.edges > maxEdges * 1.55);
    if (soft)
      warn(
        "Low local contrast variation. Check subject separation or preserve deliberate softness.",
        soft,
      );
    if (dense)
      warn(
        "Dense edges. Check if the background competes with the action.",
        dense,
      );
    if (changes.length && Math.max(...changes) < 0.65 && s.frames >= fps)
      warn(
        "Almost static at sampled times. Check pose changes and contact, or explain a hold.",
      );
    if (
      borderChanges.length &&
      Math.max(...borderChanges) < 1 &&
      /\b(pan|push|tilt|roll|tracking|zoom|dolly)\b/i.test(s.camera)
    )
      warn(
        "Little change around the frame edges. Check camera movement against fixed landmarks.",
      );
  }
  return { shot, sampled: true, samples, changes, borderChanges, flags };
}
export function artReview(file, plan) {
  const refs = [2, 6, 10, 12, 145, 155].map((second) => ({
    second,
    ...measureArt(
      ff(
        [
          "-ss",
          String(second),
          "-i",
          resolve(reference),
          "-vf",
          filter,
          "-frames:v",
          "1",
          "-f",
          "rawvideo",
          "pipe:1",
        ],
        true,
      ),
    ),
  }));
  const min = Math.min(...refs.map((r) => r.separation)),
    max = Math.max(...refs.map((r) => r.edges));
  const flags = [],
    shots = [];
  // Use actual frame numbers so even a one-frame insert stays inside its own cut.
  for (let i = 0; i < plan.shots.length; i += 500) {
    const group = plan.shots.slice(i, i + 500);
    const indices = group.flatMap(sampleFrames);
    const select = selectTree(indices);
    const raw = ff(
      [
        "-i",
        file,
        "-vf",
        "select=" + select + "," + filter,
        "-fps_mode",
        "passthrough",
        "-f",
        "rawvideo",
        "pipe:1",
      ],
      true,
    );
    if (raw.length !== indices.length * size)
      throw Error("Incomplete frame review");
    let offset = 0;
    for (const s of group) {
      const pics = sampleFrames(s).map(() => {
        const start = offset;
        offset += size;
        return raw.subarray(start, offset);
      });
      const result = analyzeShot(s, pics, plan.doc.fps, min, max);
      flags.push(...result.flags);
      shots.push(result);
    }
  }
  return { reference, refs, shots, flags };
}
