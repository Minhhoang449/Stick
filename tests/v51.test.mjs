import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { begin, nextStep } from "../muse/guide.mjs";
import {
  project,
  save,
  json,
  read,
  resolve,
  timeline,
  probe,
} from "../muse/core.mjs";
import { inspect, render } from "../muse/render.mjs";
import {
  reference,
  delivery,
  continuity,
  fingerprints,
} from "../muse/preflight.mjs";
import { analyzeShot, sampleFrames, artReview } from "../muse/art-review.mjs";
import { editorial } from "../muse/edit.mjs";

function fixture(t) {
  const name = "trial-" + randomUUID(),
    dir = project(name);
  begin(name, "k4", "A lost sandal", { seconds: 180 });
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return {
    name,
    dir,
    doc: json(dir + "/film.json"),
    design: json(dir + "/direction.json"),
  };
}

test("block final and memory on rehearsal, detect partial edits, allow original staging", async (t) => {
  const { name, dir, doc, design } = fixture(t);
  assert.equal(design.topic, "A lost sandal");
  assert.equal(design.reference, reference);
  await assert.rejects(render(name, { mode: "final" }), /Finish the rehearsal/);
  await assert.rejects(render(name, { record: true }), /Finish the rehearsal/);
  assert.ok(!fs.existsSync(resolve("out", name, "final")));
  doc.practice = false;
  for (const s of doc.chapters[0].shots) {
    s.path = "M0 0V5";
    s.idea = "Find the missing shoe";
  }
  const issues = delivery(dir, timeline(doc), {
    opening: read(dir + "/opening.tsx"),
  });
  assert.ok(issues.some((s) => s.includes("window")));
  assert.ok(issues.some((s) => s.includes("trajectories")));
  assert.ok(issues.some((s) => s.includes("direction")));
  Object.assign(design, {
    premise: "a missing shoe",
    setting: "at the ford",
    prop: "footprint",
    action: "wade",
    ending: "dry feet",
  });
  save(dir + "/direction.json", design);
  doc.chapters[0].shots[0].destination = [200, 450];
  assert.match(delivery(dir, timeline(doc), {}).join(" "), /duration/);
  doc.chapters[0].shots[0].frames = 5358;
  assert.deepEqual(delivery(dir, timeline(doc), { opening: "original" }), []);
});

test("new projects catch semantic TypeScript errors before rendering", (t) => {
  const { name, dir } = fixture(t);
  fs.appendFileSync(dir + "/opening.tsx", '\nconst x: number = "oops";');
  assert.throws(() => inspect(name), /TS2322/);
});

test("track host profile and character continuity across cuts with motivated changes", (t) => {
  const { doc, design } = fixture(t);
  const [a, b] = doc.chapters[0].shots;
  a.cast = {
    host: { gender: "female", hair: "bun", hand: "right" },
    guest: { outfit: "red" },
  };
  b.cast = {
    host: { hand: "left", prop: "lamp" },
    guest: { outfit: "blue", changeReason: "raincoat" },
  };
  b.camera = "tracking";
  b.to = b.from;
  const warnings = continuity(timeline(doc), design);
  assert.equal(warnings.length, 5);
  assert.ok(warnings.every((w) => !w.detail.includes("guest")));
  assert.match(warnings.at(-1).detail, /lens/);
});

test("draft identity detects helpers and external track bytes, ignores review journal", (t) => {
  const { dir, doc, name } = fixture(t);
  save(dir + "/audio/tracks.json", [{ file: "audio/t.wav", kind: "sfx" }]);
  save(dir + "/audio/t.wav", "a");
  const plan = timeline({ ...doc, tracks: json(dir + "/audio/tracks.json") });
  const stamp = () => fingerprints(dir, plan);
  const before = stamp();
  save(dir + "/review-log.md", "notes");
  assert.deepEqual(stamp(), before);
  save(dir + "/audio/t.wav", "b");
  const sound = stamp();
  assert.notEqual(sound.revision, before.revision);
  assert.equal(sound.shared, before.shared);
  save(dir + "/helper.ts", "export const x=0;");
  assert.notEqual(stamp().shared, before.shared);
  assert.match(nextStep(name), /render/);
});

test("inspect real in-shot frames, including single-frame inserts and returns to origin", () => {
  const s = { id: "pan", chapter: "road", camera: "pan", frames: 30, start: 5 };
  assert.deepEqual(sampleFrames({ ...s, frames: 1 }), [5]);
  assert.deepEqual(sampleFrames(s), [8, 20, 31]);
  const dark = Buffer.alloc(96 * 54, 24),
    bright = Buffer.alloc(96 * 54, 240);
  const run = (shot, pics) => analyzeShot(shot, pics, 30, 0, 1);
  const still = run(s, [dark, dark, dark]);
  assert.equal(still.flags.length, 2);
  assert.deepEqual(
    run({ ...s, holdReason: "wait" }, [dark, dark, dark]).flags,
    [],
  );
  assert.deepEqual(run(s, [dark, bright, dark]).changes, [216, 216]);
});

test("canonical film is the complete 720p master and supplies measured reference frames", () => {
  const file = resolve(reference),
    vid = probe(file).streams.find((s) => s.codec_type === "video");
  assert.deepEqual(
    [vid.width, vid.height, Number(vid.nb_frames)],
    [1280, 720, 5400],
  );
  const plan = timeline(json(resolve("projects/borrowed-light/film.json")));
  assert.equal(plan.frames, 5400);
  const review = artReview(file, plan);
  assert.equal(review.reference, reference);
  assert.equal(review.refs.length, 6);
  assert.ok(review.shots.every((s) => s.samples.length === 3));
  assert.equal(editorial(plan).chapters.length, 7);
});
