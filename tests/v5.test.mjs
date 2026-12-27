import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { rmSync } from "node:fs";
import { json, project, save } from "../muse/core.mjs";
import { begin, nextStep } from "../muse/guide.mjs";
import { measureArt } from "../muse/art-review.mjs";
import { inspect } from "../muse/render.mjs";

test("six starters load, preserve edits and report leftover practice props", (t) => {
  for (let i = 1; i <= 6; i++) {
    const name = "test-" + randomUUID(),
      dir = project(name);
    const first = begin(name, "k" + i, "A kettle and a missing minute", {
      seconds: 180,
    });
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    assert.match(first, /4s on the timeline.*180s requested/);
    assert.match(first, /practice shape/);
    const { plan, profile } = inspect(name);
    assert.equal(profile.id, "k" + i);
    assert.equal(plan.frames, 120);
    const film = json(dir + "/film.json");
    film.practice = false;
    for (const shot of film.chapters[0].shots) shot.path = "M0 0H10V10Z";
    save(dir + "/film.json", film);
    assert.throws(() => begin(name, "k1", "overwrite", {}), /exists/);
    assert.doesNotMatch(nextStep(name), /practice shape/);
  }
});
test("art scan separates a uniform field from a localized detailed subject", () => {
  const data = Buffer.alloc(96 * 54, 64);
  assert.deepEqual(measureArt(data), { separation: 0, edges: 0 });
  for (let y = 10; y < 30; y++)
    for (let x = 24; x < 60; x += 2) data[96 * y + x] = 210;
  assert.ok(measureArt(data).separation > 40);
  assert.ok(measureArt(data).edges > 0.05);
});
