import { z } from "zod";
const nat = z.number().int().nonnegative();
const token = z.object({
  w: z.string().trim().min(1),
  s: z.number().nonnegative(),
  e: z.number().positive(),
});
export function wordFrames(transcript, fps, lead = 0) {
  let last = -1;
  const words = transcript
    .flatMap((segment) => segment.words)
    .map((raw) => {
      const { w, s, e } = token.parse(raw);
      if (s < last || s >= e) throw Error("Unordered or empty word timing");
      last = s;
      const start = lead + Math.round(s * fps);
      return { w, start, end: Math.max(start + 1, lead + Math.round(e * fps)) };
    });
  if (!words.length) throw Error("No timed words");
  return words;
}
const key = (s) =>
  s
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}]/gu, "");
export function anchors(ch) {
  const events = Object.create(null),
    words = ch.words ?? [];
  let prev = -1;
  for (const w of words) {
    nat.parse(w.start);
    nat.parse(w.end);
    if (
      (!key(w.w) && !w.w.trim()) ||
      w.start < prev ||
      w.end <= w.start ||
      w.end > ch.frames
    )
      throw Error("Bad word timing " + w.w);
    prev = w.start;
  }
  for (const a of ch.actions ?? []) {
    if (!/^[a-z][a-z0-9-]*$/.test(a.id) || Object.hasOwn(events, a.id))
      throw Error("Bad or duplicate action ID");
    let f = a.frame;
    if (a.word != null || a.index != null) {
      if (f != null) throw Error("Use either a word or an absolute frame");
      const w =
        a.index != null
          ? words[nat.parse(a.index)]
          : words.filter((w) => key(w.w) === key(a.word))[
              z
                .number()
                .int()
                .positive()
                .parse(a.occurrence ?? 1) - 1
            ];
      if (!w || (a.word != null && key(w.w) !== key(a.word)))
        throw Error("Missing word for " + a.id);
      f = a.edge === "end" ? w.end - 1 : w.start;
    }
    f =
      nat.parse(f) +
      z
        .number()
        .int()
        .parse(a.offset ?? 0);
    if (f < 0 || f >= ch.frames) throw Error("Action outside chapter " + a.id);
    events[a.id] = f;
  }
  return events;
}
// Apportion an unlocked span by emotional energy. Long holds, locked cuts and timed actions win.
export function pacing(shots, frames, fps) {
  const n = shots.length;
  if (!Number.isInteger(frames) || frames < n) throw Error("Not enough frames");
  const weights = shots.map((s) => {
    const energy = z
      .number()
      .min(0)
      .max(1)
      .parse(s.energy ?? 0.5);
    const breath = s.beat === "release" ? 1.45 : s.beat === "climax" ? 0.82 : 1;
    return Math.max(0.1, (s.weight ?? 1) * breath * (1.55 - energy) * fps);
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  let x = 0;
  return shots.map((s, i) => {
    const start = Math.round(x);
    x += ((frames - n) * weights[i]) / sum;
    return { ...s, frames: 1 + Math.round(x) - start };
  });
}
export function editChapter(ch, fps) {
  if (ch.pace === "adaptive") {
    // Explicit hard cuts partition the elastic timeline. Never retime locked words.
    const cuts = [0],
      result = [];
    for (let i = 1; i < ch.shots.length; i++)
      if (ch.shots[i].cutAt != null) cuts.push(i);
    cuts.push(ch.shots.length);
    const total = ch.shots.reduce((t, s) => t + s.frames, 0);
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i],
        b = cuts[i + 1];
      const limit =
        b === ch.shots.length ? total : nat.parse(ch.shots[b].cutAt);
      const from = a === 0 ? 0 : ch.shots[a].cutAt;
      result.push(...pacing(ch.shots.slice(a, b), limit - from, fps));
    }
    ch.shots = result;
  }
  ch.events = anchors(ch);
}
export function editorial(plan) {
  const {
    doc: { fps },
    shots,
    frames,
  } = plan;
  const issue = [],
    open = new Map(),
    resolutions = [];
  const add = (s, detail) =>
    issue.push({
      second: +(s.start / fps).toFixed(2),
      shot: s.chapter + "/" + s.id,
      detail,
    });
  const hook = shots.filter((s) => s.start < 30 * fps);
  const marks = ["question", "stakes", "reveal"];
  const hookChecks = Object.fromEntries(
    marks.map((k) => [k, hook.find((s) => s.beat === k)?.start / fps]),
  );
  for (const k of marks)
    if (!Number.isFinite(hookChecks[k])) {
      hookChecks[k] = null;
      add(hook[0], "Opening: consider showing " + k + " before 30s");
    }
  if (hookChecks.question > 5)
    add(hook[0], "Consider moving the central question earlier");
  const peak = shots.find((s) => s.beat === "climax");
  const relief =
    peak && shots.find((s) => s.start > peak.start && s.beat === "release");
  if (!peak || !relief)
    add(peak ?? shots.at(-1), "Review the turning point and emotional release");
  else if (relief.energy >= peak.energy)
    add(relief, "Does the audience have room to breathe?");
  for (const [i, s] of shots.entries()) {
    if (s.opens) open.set(s.opens, s);
    if (s.closes) {
      if (!open.has(s.closes)) add(s, "Check setup for " + s.closes);
      else {
        resolutions.push({
          question: s.closes,
          from: open.get(s.closes).start / fps,
          to: s.start / fps,
        });
        open.delete(s.closes);
      }
    }
    if (s.holdReason) continue;
    const run = shots.slice(Math.max(0, i - 3), i + 1);
    if (
      run.length === 4 &&
      run.every((v) => v.frames === s.frames && !v.holdReason) &&
      (i === 3 || shots[i - 4].frames !== s.frames || shots[i - 4].holdReason)
    )
      add(
        s,
        "Four equal durations. Check the timing against the action, or keep the deliberate rhythm.",
      );
    const recent = shots.slice(Math.max(i - 3, 0), i + 1);
    if (
      recent.length === 4 &&
      typeof s.camera === "string" &&
      recent.every((v) => v.camera === s.camera)
    )
      add(s, "Four similar camera choices. Check visual repetition.");
    if (s.frames > fps * (s.energy > 0.7 ? 6 : 12))
      add(s, "Long take. Verify new information or purposeful stillness.");
  }
  for (const [k, s] of open) add(s, "Unresolved question: " + k);
  const windows = [];
  for (let start = 0; start < frames; start += fps * 15) {
    const end = Math.min(start + 30 * fps, frames);
    const group = shots.filter(
      (s) => s.start < end && s.start + s.frames > start,
    );
    const energies = group.map((s) => s.energy ?? 0.5);
    const swing = Math.max(...energies) - Math.min(...energies);
    const fresh = group.filter(
      (s) => s.start >= start && (s.beat || s.opens || s.closes),
    ).length;
    if (
      end - start >= 25 * fps &&
      swing < 0.18 &&
      !fresh &&
      !group.some((s) => s.holdReason)
    )
      add(
        group[0],
        "Low variation in a 30s window. Try a discovery or a shift in perspective.",
      );
    windows.push({
      from: start / fps,
      to: end / fps,
      shots: group.length,
      turns: fresh,
      energySwing: +swing.toFixed(2),
    });
  }
  const chapters = Array.from(new Set(shots.map((s) => s.chapter)), (id) => {
    const group = shots.filter((s) => s.chapter === id);
    const first = group[0],
      last = group.at(-1);
    const energies = group.map((s) => s.energy).filter(Number.isFinite);
    const turns = group.filter((s) => s.beat || s.opens || s.closes);
    const entry = first.start / fps,
      exit = (last.start + last.frames) / fps;
    if (exit - entry >= 30 && !turns.length && !group.some((s) => s.holdReason))
      add(
        first,
        "Check what changes in this chapter and how it leads to the next one.",
      );
    return {
      id,
      entry,
      exit,
      turns: turns.map((s) => ({
        at: s.start / fps,
        beat: s.beat ?? s.opens ?? s.closes,
      })),
      energy: energies.length
        ? [energies[0], Math.max(...energies), energies.at(-1)]
        : null,
    };
  });
  return {
    chapters,
    hookChecks,
    peakAt: peak ? peak.start / fps : null,
    releaseAt: relief ? relief.start / fps : null,
    resolutions,
    windows,
    issue,
  };
}
export function visualCheck(buf, plan) {
  const pixels = 64 * 36,
    expected = Math.floor(((plan.frames - 1) * 2) / plan.doc.fps) + 1;
  const size = Math.floor(buf.length / pixels);
  if (!size || Math.abs(size - expected) > 2)
    throw Error("Incomplete visual scan");
  const metrics = [];
  let prior;
  for (let i = 0; i < size; i++) {
    const pic = buf.subarray(i * pixels, (i + 1) * pixels);
    let sum = 0,
      sq = 0,
      d = 0;
    for (let k = 0; k < pixels; k++) {
      const y = pic[k];
      sum += y;
      sq += y * y;
      if (prior) d += Math.abs(y - prior[k]);
    }
    prior = pic;
    metrics.push([
      sum / pixels,
      Math.sqrt(Math.max(0, sq / pixels - (sum / pixels) ** 2)),
      d / pixels,
    ]);
  }
  // Compare actual mid-shot edge maps, excluding the caption strip.
  const layouts = [];
  const edges = (shots) => {
    const k = Math.floor(((shots.start + shots.frames / 2) * 2) / plan.doc.fps);
    if (k >= size || shots.frames < plan.doc.fps / 2) return null;
    const data = buf.subarray(k * pixels, (k + 1) * pixels);
    const result = new Set();
    for (let j = 0; j < 64 * 30; j++) {
      if (
        j % 64 !== 63 &&
        Math.max(
          Math.abs(data[j] - data[j + 1]),
          Math.abs(data[j] - data[j + 64]),
        ) > 25
      )
        result.add(j);
    }
    return result.size >= 42 ? result : null;
  };
  const maps = plan.shots.map(edges);
  for (let i = 1; i < maps.length; i++) {
    const current = maps[i],
      last = maps[i - 1];
    if (!current || !last) continue;
    let overlap = 0;
    for (const j of current) if (last.has(j)) overlap++;
    const similarity = (2 * overlap) / (current.size + last.size);
    const shot = plan.shots[i];
    if (similarity >= 0.72 && !shot.callback && !shot.holdReason)
      layouts.push({
        shot: shot.chapter + "/" + shot.id,
        similarity: +similarity.toFixed(3),
        detail:
          shot.camera !== plan.shots[i - 1].camera
            ? "Camera label changed but rendered edges remain similar. Inspect framing."
            : "Similar rendered composition. Check whether the return adds meaning.",
      });
  }
  const flags = [];
  const shots = plan.shots.map((s) => {
    const a = Math.ceil((s.start * 2) / plan.doc.fps),
      b = Math.ceil(((s.start + s.frames) * 2) / plan.doc.fps);
    const samples = metrics.slice(a, b);
    if (!samples.length) return { shot: s.id, samples: 0 };
    const avg = (k, v = samples) =>
      +(v.reduce((x, y) => x + y[k], 0) / Math.max(1, v.length)).toFixed(2);
    const item = {
      chapter: s.chapter,
      shot: s.id,
      at: s.start / plan.doc.fps,
      light: avg(0),
      contrast: avg(1),
      motion: avg(2, samples.slice(1)),
    };
    if (
      !s.holdReason &&
      samples.length >= 4 &&
      (item.contrast < 9 ||
        item.motion < 0.6 ||
        item.light > 239 ||
        item.light < 9)
    )
      flags.push(item);
    return item;
  });
  return { samples: size, rate: 2, shots, flags, layouts };
}
