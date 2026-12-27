import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import http from "node:http";
import { randomUUID } from "node:crypto";
import {
  brand,
  project,
  local,
  timeline,
  aligned,
  srt,
  json,
  save,
  resolve,
  read,
  run,
  ff,
  probe,
} from "../muse/core.mjs";
import { start, direct, accept, ask } from "../muse/director.mjs";
import {
  compare,
  history,
  remember,
  records,
  fingerprint,
} from "../muse/memory.mjs";
import { inspect, renderKey } from "../muse/render.mjs";
import { mix } from "../muse/audio.mjs";

function tmp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "muse-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
const fixture = () => json(project("lighthouse") + "/film.json");
test("six independent English brands match the supplied channel roster", () => {
  const profiles = Array.from({ length: 6 }, (_, i) => brand("k" + (i + 1)));
  assert.deepEqual(
    profiles.map((c) => c.handle),
    [
      "@BentRuleStories",
      "@DayLogSurvival",
      "@ParadoxLoopStories",
      "@EraDayStories",
      "@CaseTurnStories",
      "@RuleListStories",
    ],
  );
  assert.equal(new Set(profiles.map((c) => c.palette.coat)).size, 6);
  assert.throws(() => brand("k7"));
});
test("twelve-minute timeline supports unusually long takes, custom metadata, chapter offsets and SRT", () => {
  const doc = fixture();
  doc.chapters = Array.from({ length: 12 }, (_, i) => ({
    ...doc.chapters[0],
    id: "act-" + i,
    shots: [
      {
        id: "take",
        frames: 1800,
        idea: "a continuous take",
        invention: { gravity: -1 },
      },
    ],
  }));
  const plan = timeline(doc);
  assert.equal(plan.frames, 21600);
  assert.equal(plan.shots[5].invention.gravity, -1);
  assert.equal(plan.cues.at(-1).start, 19808);
  assert.match(srt(plan.cues, 30), /00:11:00,267/);
  assert.equal(timeline({ ...doc, fps: 60 }).frames, 21600);
});
test("bad inputs are rejected before rendering", () => {
  for (const slug of ["../a", "CON", "nul", "a/b", "a.b", "9bad"])
    assert.throws(() => project(slug));
  for (const item of ["../x", "a/../../x", "D:/outside", "/etc/foo"])
    assert.throws(() => local(project("lighthouse"), item));
  const doc = fixture();
  doc.chapters[0].cues[0].end = 121;
  assert.throws(() => timeline(doc), /captions/);
  doc.chapters[0].cues = [];
  doc.chapters[1].id = doc.chapters[0].id;
  assert.throws(() => timeline(doc), /Duplicate/);
});
test("aligned UTF-8, leading silence, pauses and empty data", () => {
  const cues = aligned(
    [
      {
        words: [
          { w: "Chuyện", s: 0, e: 0.3 },
          { w: "gì?", s: 0.4, e: 0.7 },
          { w: "Đây.", s: 1.6, e: 2 },
        ],
      },
    ],
    30,
    15,
  );
  assert.deepEqual(cues, [
    { text: "Chuyện gì?", start: 15, end: 36 },
    { text: "Đây.", start: 63, end: 75 },
  ]);
  assert.throws(() => aligned([], 30));
});
test("memory compares within an episode, channel and across channels and allows intentional echoes", (t) => {
  const base = tmp(t),
    plan = timeline(fixture()),
    prior = records("prev", plan);
  remember("prev", prior, base);
  assert.equal(history("prev", base).length, 0);
  remember("prev", prior, base);
  assert.equal(history("next", base).length, 2);
  const next = records("next", plan);
  assert.equal(compare(next, prior)[0].scope, "channel");
  next[0].channel = "k1";
  next[0].callback = "A deliberate reappearance";
  assert.equal(compare(next, prior)[0].scope, "cross-channel");
  assert.equal(compare(next, prior)[0].review, "intentional return");
  assert.equal(compare([next[0], next[0]], [])[0].scope, "episode");
  const image = fingerprint(
    Buffer.from(Array.from({ length: 72 }, (_, i) => i * 3)),
  );
  assert.equal(image.length, 64);
  assert.equal(fingerprint(Buffer.alloc(72)), null);
  assert.equal(
    compare(
      [{ ...next[0], image, idea: "Changed" }],
      [{ ...prior[0], image }],
    )[0].imageDistance,
    0,
  );
});
test("stable cache identity changes for scene edits, mode or engine version", () => {
  const k = renderKey({}, "a", "draft", "v1");
  assert.equal(k, renderKey({}, "a", "draft", "v1"));
  for (const args of [
    [{}, "b", "draft", "v1"],
    [{}, "a", "final", "v1"],
    [{}, "a", "draft", "v2"],
  ])
    assert.notEqual(k, renderKey(...args));
});
test("OpenAI-compatible transport uses local test server, no paid requests", async (t) => {
  const server = http.createServer(async (req, res) => {
    let text = "";
    for await (const part of req) text += part;
    const input = JSON.parse(text);
    res.end(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify([req.url, input.messages[1].content]),
            },
          },
        ],
      }),
    );
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const saved = process.env.MUSE_SHIM_URL;
  try {
    process.env.MUSE_SHIM_URL =
      "http://127.0.0.1:" + server.address().port + "/v1";
    const [url, body] = JSON.parse(await ask("propose", { topic: "wind" }));
    assert.equal(url, "/v1/chat/completions");
    assert.match(body, /wind/);
  } finally {
    server.close();
    if (saved === undefined) delete process.env.MUSE_SHIM_URL;
    else process.env.MUSE_SHIM_URL = saved;
  }
});
test("director resumes, stages original TSX, never runs rejected output and supports redrawing one chapter", async (t) => {
  const name = "test-" + randomUUID(),
    dir = start(name, "k3", "Is time circular?");
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const calls = [];
  const mock = async (task, context) => {
    calls.push(task);
    if (task.startsWith("Design"))
      return JSON.stringify({
        vision: "moving shadows",
        chapters: [
          { id: "glass", title: "Glass", brief: "A shadow races a clock." },
        ],
      });
    if (context.current)
      return JSON.stringify({
        id: "glass",
        title: "Glass",
        shots: [{ id: "first", frames: 333, idea: "time as a paper kite" }],
      });
    return 'export default function Scene(){return <svg><circle r="40"/></svg>}';
  };
  await direct(name, { only: "plan" }, mock);
  await assert.rejects(
    () => direct(name, {}, async () => "<bad>"),
    /Invalid TSX/,
  );
  assert.equal(fs.existsSync(dir + "/glass.tsx"), false);
  await direct(name, {}, mock);
  await direct(name, {}, mock);
  assert.equal(calls.length, 3);
  await direct(name, { redraw: "glass" }, mock);
  assert.equal(calls.length, 4);
  const brief = json(dir + "/brief.json");
  save(dir + "/brief.json", {
    ...brief,
    notes: "Change the staging to a one-take shadow play.",
  });
  await direct(name, { only: "plan" }, mock);
  assert.throws(() => accept(name, true), /Incomplete/);
  await direct(name, {}, mock);
  assert.equal(calls.length, 7);
  assert.throws(() => accept(name, false));
  accept(name, true);
  assert.equal(inspect(name).plan.frames, 333);
  assert.throws(() => accept(name, true));
});
test("FFmpeg mix handles narration, looped ambience, event offset and AAC", (t) => {
  const dir = tmp(t);
  ff([
    "-f",
    "lavfi",
    "-i",
    "color=c=gray:s=320x180:r=30:d=2",
    "-c:v",
    "libx264",
    dir + "/test.mp4",
  ]);
  ff([
    "-f",
    "lavfi",
    "-i",
    "anoisesrc=duration=0.6:seed=42:amplitude=0.1",
    dir + "/clip.wav",
  ]);
  const tracks = ["voice", "ambience", "sfx"].map((kind, i) => ({
    kind,
    file: "clip.wav",
    at: i * 6,
    loop: i === 1,
    fadeOut: 2,
  }));
  mix(
    dir,
    {
      tracks: tracks.map((t) => ({ ...t, volume: 0.6, frames: 60 - t.at })),
      frames: 60,
      doc: { fps: 30 },
    },
    dir + "/test.mp4",
    dir + "/result.mp4",
  );
  const p = probe(dir + "/result.mp4");
  assert.ok(p.streams.some((s) => s.codec_name === "aac"));
  assert.ok(Math.abs(+p.format.duration - 2) < 0.05);
});
test("legacy cues preserves Vietnamese and does not truncate output for an empty transcript", (t) => {
  const dir = tmp(t),
    src = dir + "/in.json",
    out = dir + "/out.ts";
  const go = () =>
    run(process.env.PYTHON || "python", [resolve("scripts/cues.py"), src, out]);
  save(src, [{ words: [{ w: "Chuyện", s: 0.1, e: 0.4 }] }]);
  go();
  const previous = read(out);
  assert.ok(previous.includes("Chuy\\u1ec7n"));
  save(src, []);
  assert.throws(go);
  assert.equal(read(out), previous);
});
