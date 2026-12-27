import { editChapter } from "./edit.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { z } from "zod";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const resolve = (...parts) => path.resolve(root, ...parts);
export const read = (file) =>
  fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
export const json = (file) => JSON.parse(read(file));
export const hash = (data) =>
  createHash("sha256")
    .update(
      typeof data === "string" || Buffer.isBuffer(data)
        ? data
        : JSON.stringify(data),
    )
    .digest("hex");
export function save(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = file + "." + randomUUID() + ".part";
  fs.writeFileSync(
    temp,
    typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n",
  );
  fs.renameSync(temp, file);
}
export function run(bin, args, binary = false) {
  const p = spawnSync(bin, args, {
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
    encoding: binary ? null : "utf8",
  });
  if (p.error) throw p.error;
  if (p.status !== 0)
    throw Error(
      bin + " exited " + p.status + " " + String(p.stderr).slice(-2200),
    );
  return p.stdout;
}
export function ff(args, binary = false) {
  // FFmpeg 7+ can read long graphs from a file, avoiding the Windows command-line limit.
  const files = [];
  try {
    args = [...args];
    for (let i = 0; i < args.length - 1; i++) {
      if (
        !["-vf", "-filter_complex"].includes(args[i]) ||
        args[i + 1].length < 10000
      )
        continue;
      const file = resolve(".muse", "graph-" + randomUUID() + ".txt");
      save(file, args[i + 1]);
      files.push(file);
      args[i] = args[i] === "-vf" ? "-/filter:v" : "-/filter_complex";
      args[i + 1] = file;
    }
    return run(
      "ffmpeg",
      ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", ...args],
      binary,
    );
  } finally {
    for (const file of files) fs.rmSync(file, { force: true });
  }
}
export const probe = (file) =>
  JSON.parse(
    run("ffprobe", [
      "-v",
      "error",
      "-show_streams",
      "-show_format",
      "-of",
      "json",
      file,
    ]),
  );
export const id = z
  .string()
  .regex(/^[a-z][a-z0-9-]{0,79}$/)
  .refine((s) => !/^(con|prn|aux|nul|com\d|lpt\d)$/.test(s));
export const channel = z.string().regex(/^k[1-6]$/);
export const brand = (k) =>
  json(resolve("channels", channel.parse(k) + ".json"));
export const project = (name) => resolve("projects", id.parse(name));
export function local(dir, name) {
  if (
    !name ||
    name.includes("\\") ||
    name.includes(":") ||
    name.split("/").some((s) => s === ".." || s === "." || !s)
  )
    throw Error("Invalid project path " + name);
  const file = path.resolve(dir, name);
  if (!file.startsWith(path.resolve(dir) + path.sep))
    throw Error("Outside project");
  return file;
}
const label = z.string().trim().min(1);
const positive = z.number().int().positive(),
  frame = z.number().int().nonnegative();
const cue = z.object({ start: frame, end: positive, text: label });
const track = z.object({
  file: label,
  kind: z.enum(["voice", "music", "ambience", "sfx"]),
  at: frame.default(0),
  frames: positive.optional(),
  volume: z.number().min(0).max(4).default(1),
  loop: z.boolean().default(false),
  fadeIn: frame.default(0),
  fadeOut: frame.default(0),
});
const shot = z
  .object({
    id,
    frames: positive,
    idea: label,
    callback: z.string().optional(),
  })
  .passthrough();
export const chapter = z
  .object({
    id,
    title: label,
    shots: z.array(shot).min(1),
    cues: z.array(cue).default([]),
    tracks: z.array(track).default([]),
  })
  .passthrough();
export const film = z
  .object({
    channel,
    topic: label,
    fps: z.number().int().min(1).max(60).default(30),
    captions: z.boolean().default(true),
    chapters: z.array(chapter).min(1),
    tracks: z.array(track).default([]),
  })
  .passthrough();
export function timeline(input) {
  const doc = film.parse(input),
    seen = new Set(),
    warnings = [],
    shots = [],
    cues = [],
    tracks = [];
  let head = 0;
  function add(track, offset, total) {
    if (track.at >= total || track.at + (track.frames || 0) > total)
      throw Error("Track outside timeline " + track.file);
    tracks.push({
      ...track,
      at: offset + track.at,
      frames: track.frames ?? total - track.at,
    });
  }
  for (const c of doc.chapters) {
    if (seen.has(c.id)) throw Error("Duplicate chapter " + c.id);
    seen.add(c.id);
    c.frames = c.shots.reduce((n, s) => n + s.frames, 0);
    editChapter(c, doc.fps);
    const inside = new Set(),
      start = head;
    for (const s of c.shots) {
      if (inside.has(s.id)) throw Error("Duplicate shot " + s.id);
      inside.add(s.id);
      shots.push({ ...s, chapter: c.id, start: head });
      head += s.frames;
    }
    c.frames = head - start;
    let end = 0;
    for (const q of c.cues) {
      if (q.start < end || q.end <= q.start || q.end > c.frames)
        throw Error("Invalid or overlapping captions " + c.id);
      if (q.text.length > 65)
        warnings.push("Check caption width in " + c.id + ": " + q.text);
      cues.push({ ...q, start: q.start + start, end: q.end + start });
      end = q.end;
    }
    for (const t of c.tracks) add(t, start, c.frames);
  }
  for (const t of doc.tracks) add(t, 0, head);
  return { doc, frames: head, shots, cues, tracks, warnings };
}
export function srt(cues, fps) {
  const pad = (n, k = 2) => String(n).padStart(k, "0");
  function stamp(f) {
    const ms = Math.round((f * 1000) / fps);
    return (
      pad(Math.floor(ms / 3600000)) +
      ":" +
      pad(Math.floor(ms / 60000) % 60) +
      ":" +
      pad(Math.floor(ms / 1000) % 60) +
      "," +
      pad(ms % 1000, 3)
    );
  }
  return cues
    .map((q, i) =>
      [i + 1, stamp(q.start) + " --> " + stamp(q.end), q.text, ""].join("\n"),
    )
    .join("\n");
}
export function aligned(rows, fps, lead = 0) {
  const words = rows.flatMap((r) => r.words);
  if (!words.length) throw Error("Empty alignment");
  const out = [];
  let current;
  for (const { s, e, w } of words) {
    if (!(s >= 0 && e > s && w?.trim())) throw Error("Invalid word alignment");
    const start = lead + Math.round(s * fps),
      end = Math.max(start + 1, lead + Math.round(e * fps));
    if (
      !current ||
      start - current.end > fps * 0.35 ||
      current.text.length + w.length > 42 ||
      /[.?!]$/.test(current.text)
    ) {
      if (current) current.end = Math.min(current.end, start);
      current = { start, end, text: w.trim() };
      out.push(current);
    } else {
      current.end = end;
      current.text += " " + w.trim();
    }
  }
  return out;
}
