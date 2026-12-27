import test from "node:test";
import assert from "node:assert/strict";
import { timeline, project, json, resolve, read, brand } from "../muse/core.mjs";
import { editorial } from "../muse/edit.mjs";
import { reviewMap } from "../muse/review.mjs";

test("review maps shot IDs to chapter frames and global times without silently approving flags", () => {
  const plan = timeline(json(project("lighthouse") + "/film.json"));
  plan.shots[1].idea = "A | B\n<img src='outside'>";
  plan.shots[1].callback = "intentional";
  const report = {
    edit: editorial(plan), warnings: ["Silent"], pictureChecks: ["freeze_start: 3"],
    visual: {flags: [{chapter:"window", shot:"arrival", light:3, contrast:2, motion:0}]},
    repetition: [{shot:"window/arrival", match:"k1/test/other/a", scope:"cross-channel"}],
  };
  const before = JSON.stringify({ plan, report });
  const text = reviewMap(plan, report);
  assert.match(text, /00:04\.000 · Check join beacon → window/);
  assert.ok(text.includes("00:04.000 | window/arrival | 0–120 | A \\| B &lt;img"));
  for (const word of ["intentional", "Silent", "freeze\\_start", "light 3", "k1/test/other/a", "Opening:"])
    assert.ok(text.includes(word), word);
  assert.equal(JSON.stringify({ plan, report }), before);
});

test("handbook covers all active profiles and review follows the three-minute cut", () => {
  const book = read(resolve("docs/DIRECTING.md"));
  for (let i = 1; i <= 6; i++) assert.ok(book.includes(brand("k" + i).name));
  const plan = timeline(json(project("borrowed-light") + "/film.json"));
  const text = reviewMap(plan, { edit: editorial(plan), warnings: [], pictureChecks: [],
    visual: {flags: []}, repetition: [] });
  assert.ok(text.includes("02:23.000 · spring/launch · Check climax"));
  assert.ok(text.includes("02:31.000 · homecoming/ignite · Check release"));
  assert.equal(text.split("\n").filter(s => /^\| \d+:/.test(s)).length,plan.shots.length);
});
