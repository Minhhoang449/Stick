import { wordFrames } from "./edit.mjs";
import fs from "node:fs";
import path from "node:path";
import {
  aligned,
  film,
  ff,
  hash,
  json,
  local,
  probe,
  resolve,
  run,
  save,
  timeline,
} from "./core.mjs";

function timedPlan(manifest, dir, key, words, lead) {
  const doc = film.parse(json(manifest));
  if (!Number.isInteger(lead) || lead < 0)
    throw Error("Expected a nonnegative frame lead");
  const c = doc.chapters.find((c) => c.id === key);
  if (!c) throw Error("Unknown chapter");
  if (words) {
    const rows = json(local(dir, words));
    c.words = wordFrames(rows, doc.fps, lead);
    c.cues = aligned(rows, doc.fps, lead);
  }
  return timeline(doc);
}
export function conform(dir, key, words, lead = 0) {
  if (!words) throw Error("Supply an alignment JSON file");
  const manifest = path.join(dir, "film.json");
  const plan = timedPlan(manifest, dir, key, words, lead);
  save(manifest, plan.doc);
  return plan.doc.chapters.find((c) => c.id === key).events;
}
export function narration(dir, key, file, words, lead = 0) {
  const manifest = path.join(dir, "film.json"),
    plan = timedPlan(manifest, dir, key, words, lead);
  const c = plan.doc.chapters.find((c) => c.id === key);
  const source = local(dir, file),
    info = probe(source),
    length = +info.format.duration;
  if (!info.streams.some((s) => s.codec_type === "audio"))
    throw Error("Missing narration stream");
  if (
    !Number.isFinite(length) ||
    lead + Math.round(length * plan.doc.fps) > c.frames + 1
  )
    throw Error("Voice exceeds chapter. Adjust shot frames first.");
  c.tracks = [
    ...c.tracks.filter((t) => t.kind !== "voice"),
    { kind: "voice", at: lead, file },
  ];
  save(manifest, timeline(plan.doc).doc);
}
export function tts(dir, key, voice, model = "eleven_v4") {
  const doc = film.parse(json(path.join(dir, "film.json")));
  const c = doc.chapters.find((b) => b.id === key);
  if (!c?.cues.length || !voice)
    throw Error("Need captions and an ElevenLabs voice ID");
  const script = c.cues.map((x) => x.text).join(" ");
  const cache = "audio/" + hash({ voice, model, script });
  const dest = local(dir, cache);
  if (!fs.existsSync(dest + ".mp3") || !fs.existsSync(dest + ".json")) {
    save(dest + ".txt", script);
    run(process.env.PYTHON || "python", [
      "-X",
      "utf8",
      resolve("scripts/tts.py"),
      voice,
      dest + ".txt",
      dest + ".mp3",
      "--model",
      model,
      "--json",
      dest + ".json",
    ]);
  }
  console.log("Cached voice", cache);
  narration(dir, key, cache + ".mp3", cache + ".json");
}
export function mix(dir, plan, video, out) {
  const { tracks, frames, doc } = plan,
    fps = doc.fps,
    total = frames / fps;
  const trim = doc.masterTrimDb ?? 0;
  if (!Number.isFinite(trim) || trim > 0 || trim < -24) throw Error("masterTrimDb must be between -24 and 0");
  const reuse = new Map();
  const inputs = [],
    filters = [],
    groups = { speech: [], bed: [], fx: [] };
  for (const [i, t] of tracks.entries()) {
    const file = local(dir, t.file);
    if (!reuse.has(file)) reuse.set(file, probe(file));
    const info = reuse.get(file);
    if (!info.streams.some((s) => s.codec_type === "audio"))
      throw Error("No audio stream " + t.file);
    const duration = t.frames / fps;
    if (t.kind === "voice" && +info.format.duration > duration + 0.06)
      throw Error("Voice clipped " + t.file);
    if (t.loop) inputs.push("-stream_loop", "-1");
    inputs.push("-i", file);
    const chain = [
      "aresample=48000",
      "aformat=channel_layouts=stereo",
      "atrim=duration=" + duration,
      "asetpts=PTS-STARTPTS",
      "volume=" + t.volume,
    ];
    if (t.fadeIn) chain.push("afade=t=in:d=" + t.fadeIn / fps);
    if (t.fadeOut)
      chain.push(
        "afade=t=out:st=" +
          Math.max(0, duration - t.fadeOut / fps) +
          ":d=" +
          t.fadeOut / fps,
      );
    chain.push("adelay=" + Math.round((t.at * 48000) / fps) + "S:all=1");
    filters.push("[" + (i + 1) + ":a:0]" + chain.join(",") + "[t" + i + "]");
    groups[
      t.kind === "voice" ? "speech" : t.kind === "sfx" ? "fx" : "bed"
    ].push("[t" + i + "]");
  }
  const amix = (n) => "amix=inputs=" + n + ":duration=longest:normalize=0";
  const layers = [];
  for (const [name, labels] of Object.entries(groups)) {
    if (!labels.length) continue;
    filters.push(
      labels.join("") +
        amix(labels.length) +
        ",apad,atrim=duration=" +
        total +
        "[" +
        name +
        "]",
    );
    layers.push("[" + name + "]");
  }
  if (groups.speech.length && groups.bed.length) {
    filters.push(
      "[speech]asplit=2[narr][key]",
      "[bed][key]sidechaincompress=threshold=0.035:ratio=6:attack=25:release=370[ducked]",
    );
    layers.splice(0, 2, "[narr]", "[ducked]");
  }
  if (!layers.length)
    filters.push(
      "anullsrc=r=48000:cl=stereo,atrim=duration=" + total + "[mix]",
    );
  else
    filters.push(
      layers.join("") +
        amix(layers.length) +
        ",loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,volume=" + trim + "dB[mix]",
    );
  ff([
    "-i",
    video,
    ...inputs,
    "-filter_complex",
    filters.join(";"),
    "-map",
    "0:v:0",
    "-map",
    "[mix]",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-ar",
    "48000",
    "-t",
    String(total),
    "-movflags",
    "+faststart",
    out,
  ]);
}

