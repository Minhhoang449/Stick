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

export function artReview(file, plan) {
  const reference = ff(
    [
      "-i",
      resolve("docs/frames/borrowed-light.jpg"),
      "-vf",
      "scale=192:162:flags=area,format=gray",
      "-frames:v",
      "1",
      "-f",
      "rawvideo",
      "pipe:1",
    ],
    true,
  );
  const refs = Array.from({ length: 6 }, (_, i) => {
    const pixels = Buffer.alloc(size);
    for (let y = 0; y < height; y++) {
      const offset = (Math.floor(i / 2) * height + y) * 192 + (i % 2) * width;
      reference.copy(pixels, y * width, offset, offset + width);
    }
    return measureArt(pixels);
  });
  const minSeparation = Math.min(...refs.map((r) => r.separation));
  const maxEdges = Math.max(...refs.map((r) => r.edges));
  const flags = [];
  const samples = ff(
    [
      "-i",
      file,
      "-vf",
      "fps=2,scale=96:54:flags=area,format=gray",
      "-f",
      "rawvideo",
      "pipe:1",
    ],
    true,
  );
  const shots = plan.shots.map((s) => {
    const id = s.chapter + "/" + s.id;
    const index = Math.floor((2 * (s.start + s.frames / 2)) / plan.doc.fps);
    const time = (index + 0.5) / 2;
    if (
      index * size + size > samples.length ||
      time * plan.doc.fps < s.start ||
      time * plan.doc.fps >= s.start + s.frames
    )
      return { shot: id, sampled: false };
    const metrics = measureArt(
      samples.subarray(index * size, (index + 1) * size),
    );
    if (!s.holdReason) {
      if (metrics.separation < minSeparation * 0.55)
        flags.push({
          shot: id,
          second: time,
          detail:
            "Low local contrast variation. Check subject separation or preserve deliberate softness.",
        });
      if (metrics.edges > maxEdges * 1.55)
        flags.push({
          shot: id,
          second: time,
          detail:
            "Dense edges. Check if the background competes with the action.",
        });
    }
    return { shot: id, second: time, sampled: true, ...metrics };
  });
  return { reference: "docs/frames/borrowed-light.jpg", refs, shots, flags };
}
