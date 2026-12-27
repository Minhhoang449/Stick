import fs from "node:fs";
import path from "node:path";
import { resolve, json, save, ff, hash } from "./core.mjs";
export const historyDir = resolve(".muse", "memory");
export function history(except, base = historyDir) {
  return fs.existsSync(base)
    ? fs
        .readdirSync(base)
        .filter((f) => f.endsWith(".json") && f !== except + ".json")
        .flatMap((f) => json(path.join(base, f)).records)
    : [];
}
function tokens(text) {
  return new Set(
    text
      .toLowerCase()
      .normalize("NFKC")
      .match(/[\p{L}\p{N}]+/gu)
      ?.filter(
        (w) =>
          w.length > 2 &&
          !["the", "and", "with", "from", "into", "for"].includes(w),
      ) || [],
  );
}
function similarity(a, b) {
  if (!a.size || !b.size) return 0;
  let same = 0;
  for (const x of a) if (b.has(x)) same++;
  return (2 * same) / (a.size + b.size);
}
// Perceptual difference hash plus luminance variation. Suppress flat frames.
export function fingerprint(buf) {
  if (buf.length !== 72 || Math.max(...buf) - Math.min(...buf) < 28)
    return null;
  let bits = "";
  for (let i = 0; i < 72; i++)
    if (i % 9 !== 8) bits += Number(buf[i] > buf[i + 1]);
  return bits;
}
// A flat sum of hundreds of eq() terms exceeds FFmpeg's expression recursion limit.
// Split on frame number so only one path is evaluated per frame.
export function selectTree(indices) {
  if (indices.length === 1) return "eq(n\\," + indices[0] + ")";
  const m = Math.floor(indices.length / 2);
  return (
    "if(lt(n\\," +
    indices[m] +
    ")\\," +
    selectTree(indices.slice(0, m)) +
    "\\," +
    selectTree(indices.slice(m)) +
    ")"
  );
}
export function samples(file, shots, fps) {
  if (!shots.length) return [];
  const indices = shots.map((s) => s.start + Math.floor(s.frames / 2));
  const select = selectTree(indices);
  const bytes = ff(
    [
      "-i",
      file,
      "-vf",
      "select=" + select + ",scale=9:8:flags=area,format=gray",
      "-fps_mode",
      "passthrough",
      "-f",
      "rawvideo",
      "pipe:1",
    ],
    true,
  );
  if (bytes.length !== 72 * shots.length) throw Error("Missing QA samples");
  return shots.map((_, i) => fingerprint(bytes.subarray(i * 72, i * 72 + 72)));
}
export function records(name, plan, visual = [], sources = {}) {
  return plan.shots.map((s, i) => ({
    film: name,
    channel: plan.doc.channel,
    chapter: s.chapter,
    shot: s.id,
    idea: s.idea,
    callback: s.callback,
    image: visual[i],
    source: sources[s.chapter] && hash(sources[s.chapter].replace(/\s+/g, " ")),
  }));
}
export function compare(rows, prior) {
  const list = prior.map((row) => ({ row, set: tokens(row.idea) })),
    findings = [];
  for (const a of rows) {
    const terms = tokens(a.idea);
    const best = {};
    for (const { row: b, set } of list) {
      const score = a.idea === b.idea ? 1 : similarity(terms, set);
      const distance =
        a.image && b.image
          ? [...a.image].reduce((d, v, i) => d + Number(v !== b.image[i]), 0)
          : null;
      const code =
        a.source &&
        a.source === b.source &&
        (a.film !== b.film || a.chapter !== b.chapter);
      if (score < 0.72 && (distance === null || distance > 4) && !code)
        continue;
      const scope =
        a.film === b.film
          ? "episode"
          : a.channel === b.channel
            ? "channel"
            : "cross-channel";
      const rank =
        Number(Boolean(code)) * 2 +
        score +
        (distance == null ? 0 : 1 - distance / 64);
      if (!best[scope] || best[scope].rank < rank)
        best[scope] = {
          rank,
          scope,
          shot: a.chapter + "/" + a.shot,
          match: [b.channel, b.film, b.chapter, b.shot].join("/"),
          idea: b.idea,
          textScore: +score.toFixed(2),
          imageDistance: distance,
          sameCode: !!code,
          callback: a.callback,
          review: a.callback ? "intentional return" : "review for repetition",
        };
    }
    findings.push(...Object.values(best));
    list.push({ row: a, set: terms });
  }
  return findings;
}
export function remember(name, rows, base = historyDir) {
  save(path.join(base, name + ".json"), {
    updated: new Date().toISOString(),
    records: rows,
  });
}
