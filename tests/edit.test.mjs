import { test } from "node:test";
import assert from "node:assert/strict";
import {
  editChapter,
  wordFrames,
  anchors,
  pacing,
  editorial,
  visualCheck,
} from "../muse/edit.mjs";
import { timeline } from "../muse/core.mjs";
import { conform } from "../muse/audio.mjs";
import { save, json } from "../muse/core.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
test("apply words before resolving pending actions; preserve manifest on error", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "conform-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const manifest = path.join(dir, "film.json");
  save(manifest, {
    channel: "k1",
    topic: "test",
    chapters: [
      {
        id: "start",
        title: "Sky",
        shots: [{ id: "s", idea: "Flash", frames: 90 }],
        actions: [{ id: "flash", word: "now" }],
      },
    ],
  });
  save(path.join(dir, "align.json"), [
    { words: [{ w: "Now!", s: 0.5, e: 1.1 }] },
  ]);
  assert.equal(conform(dir, "start", "align.json", 3).flash, 18);
  const before = json(manifest);
  save(path.join(dir, "align.json"), [
    { words: [{ w: "later", s: 0.5, e: 1.1 }] },
  ]);
  assert.throws(() => conform(dir, "start", "align.json"));
  assert.deepEqual(json(manifest), before);
});

test("sync duplicate words, punctuation, lead, offset, end and index", () => {
  const words = wordFrames(
    [
      {
        words: [
          { w: "Go,", s: 0.11, e: 0.4 },
          { w: "go!", s: 1.05, e: 1.3 },
        ],
      },
    ],
    30,
    9,
  );
  const a = anchors({
    frames: 60,
    words,
    actions: [
      { id: "turn", word: "go", occurrence: 2, offset: -1 },
      { id: "jump", index: 0, edge: "end" },
      { id: "land", frame: 55 },
    ],
  });
  assert.deepEqual({ ...a }, { turn: 40, jump: 20, land: 55 });
  assert.throws(
    () => anchors({ frames: 60, words, actions: [{ id: "x", word: "lost" }] }),
    /Missing/,
  );
  assert.throws(() => wordFrames([{ words: [{ w: "x", s: 1, e: 0 }] }], 30));
});
test("energy retimes only elastic shots, retaining locked cuts and exact total", () => {
  const c = {
    frames: 330,
    pace: "adaptive",
    shots: [
      { energy: 1, frames: 120 },
      { energy: 0, frames: 120, beat: "release" },
      { cutAt: 240, frames: 90 },
    ],
  };
  editChapter(c, 30);
  assert.ok(c.shots[0].frames < c.shots[1].frames);
  assert.equal(c.shots[0].frames + c.shots[1].frames, 240);
  assert.equal(c.shots[2].frames, 90);
  assert.throws(() => pacing(c.shots, 2, 30));
});
test("opening, attention drift, camera repetition, climax and payoff are advisory", () => {
  const doc = {
    channel: "k6",
    topic: "test",
    chapters: [
      {
        id: "watch",
        title: "Late",
        shots: Array.from({ length: 7 }, (_, i) => ({
          id: "s-" + i,
          frames: 240,
          camera: "fixed",
          idea: "Silence",
        })),
      },
    ],
  };
  const edit = editorial(timeline(doc));
  assert.ok(edit.issue.some((i) => i.detail.includes("Low variation")));
  assert.ok(edit.issue.some((i) => i.detail.includes("camera")));
  const arr = doc.chapters[0].shots;
  ["question", "stakes", "reveal", "climax", "release"].forEach(
    (beat, i) => (arr[i].beat = beat),
  );
  arr[0].opens = "mystery";
  arr[4].closes = "mystery";
  const e = editorial(timeline(doc));
  assert.equal(e.hookChecks.reveal, 16);
  assert.equal(e.resolutions[0].to, 32);
  assert.equal(e.peakAt, 24);
});
test("detect a low contrast hold but respect intentional pauses", () => {
  const plan = {
    doc: { fps: 30 },
    frames: 120,
    shots: [{ start: 0, frames: 120 }],
  };
  const data = Buffer.alloc(64 * 36 * 8, 75);
  assert.equal(visualCheck(data, plan).flags.length, 1);
  plan.shots[0].holdReason = "Blackout";
  assert.equal(visualCheck(data, plan).flags.length, 0);
});

test("cafe regression: detect equal cuts and matching layouts despite changing labels", () => {
  const shots = Array.from({ length: 12 }, (_, i) => ({
    id: "s" + i,
    frames: 150,
    idea: "cake",
    camera: i % 2 ? "wide" : "close",
  }));
  const plan = timeline({
    channel: "k1",
    topic: "cafe",
    fps: 30,
    chapters: [{ id: "room", title: "Room", shots }],
  });
  assert.equal(
    editorial(plan).issue.filter((s) => s.detail.includes("equal durations"))
      .length,
    1,
  );
  const pixels = Buffer.alloc(120 * 64 * 36);
  for (let i = 0; i < pixels.length; i++) pixels[i] = i % 8 < 4 ? 20 : 200;
  assert.equal(visualCheck(pixels, plan).layouts.length, 11);
  plan.shots[1].callback = "Conscious return";
  assert.equal(visualCheck(pixels, plan).layouts.length, 10);
});
