import { artReview } from "../muse/art-review.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { ff, timeline, save } from "../muse/core.mjs";
import { samples } from "../muse/memory.mjs";
import { qa } from "../muse/render.mjs";
import { mix } from "../muse/audio.mjs";
const work = mkdtempSync(path.join(tmpdir(), "muse-length-"));
try {
  const plan = timeline({
    channel: "k1",
    topic: "Engineering test",
    chapters: Array.from({ length: 12 }, (_, i) => ({
      id: "ch-" + i,
      title: "Part " + i,
      shots: Array.from({ length: 20 }, (_, j) => ({
        id: "s-" + j,
        frames: 90,
        idea: "QA " + j,
      })),
    })),
  });
  ff([
    "-f",
    "lavfi",
    "-i",
    "testsrc2=size=320x180:rate=30:duration=60",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    work + "/src.mp4",
  ]);
  save(work + "/concat.txt", "file 'src.mp4'\n".repeat(12));
  ff([
    "-f",
    "concat",
    "-i",
    work + "/concat.txt",
    "-c:v",
    "copy",
    work + "/video.mp4",
  ]);
  mix(work, plan, work + "/video.mp4", work + "/film.mp4");
  const report = qa(work + "/film.mp4", plan, 320, work);
  assert.equal(report.frames, 21600);
  assert.equal(report.sampledFrames.at(-1), 21599);
  assert.equal(samples(work + "/film.mp4", plan.shots, 30).length, 240);
  const art = artReview(work + "/film.mp4", plan);
  assert.equal(art.shots.flatMap((s) => s.samples).length, 720);
  const rapid = Array.from({ length: 720 }, (_, i) => ({
    start: i * 30,
    frames: 30,
  }));
  assert.equal(samples(work + "/film.mp4", rapid, 30).length, 720);
  console.log(
    "Passed 12 chapter FFmpeg test:",
    report.seconds,
    "seconds, 240 samples, last frame",
    report.sampledFrames.at(-1),
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
