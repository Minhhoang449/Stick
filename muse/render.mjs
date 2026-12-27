import { typecheck, fingerprints, continuity, delivery } from "./preflight.mjs";
import { artReview } from "./art-review.mjs";
import { editorial, visualCheck } from "./edit.mjs";
import { reviewMap } from "./review.mjs";
import { nativeDraw } from "./raster.mjs";

import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { bundle } from "@remotion/bundler";
import { openBrowser, getCompositions, renderMedia } from "@remotion/renderer";
import {
  brand,
  resolve,
  read,
  json,
  save,
  hash,
  ff,
  probe,
  project,
  local,
  timeline,
  srt,
} from "./core.mjs";
import { records, samples, compare, history, remember } from "./memory.mjs";
import { mix } from "./audio.mjs";
import { syntax } from "./director.mjs";

const widths = { draft: 640, preview: 1280, final: 1920 };
export function inspect(name) {
  const dir = project(name),
    doc = json(path.join(dir, "film.json"));
  const sound = path.join(dir, "audio", "tracks.json");
  if (fs.existsSync(sound))
    doc.tracks = [...(doc.tracks ?? []), ...json(sound)];
  const plan = timeline(doc);
  const profile = brand(plan.doc.channel),
    sources = {};
  for (const c of plan.doc.chapters) {
    if (["skia", "skia-gl"].includes(plan.doc.renderer)) {
      sources[c.id] = read(path.join(dir, "art.py")) + "\n# " + c.id;
      continue;
    }
    sources[c.id] = read(path.join(dir, c.id + ".tsx"));
    syntax(sources[c.id]);
  }
  for (const t of plan.tracks)
    if (!fs.existsSync(local(dir, t.file))) throw Error("Missing " + t.file);
  typecheck(dir, plan);
  const file = path.join(dir, "direction.json");
  const checks = continuity(plan, fs.existsSync(file) ? json(file) : {});
  return {
    dir,
    plan,
    profile,
    sources,
    checks,
    pendingWork: delivery(dir, plan, sources),
  };
}
function dataFor(doc, chapter, profile) {
  const { tracks, cues, shots, ...meta } = chapter;
  return {
    chapter: meta,
    shots,
    brand: profile,
    fps: doc.fps,
    cues: doc.captions ? cues : [],
  };
}
export function renderKey(data, source, mode, engine) {
  return hash({ data, source, mode, engine });
}
function valid(file, count, width, fps) {
  try {
    const stream = probe(file).streams.find((t) => t.codec_type === "video");
    const [a, b] = stream.avg_frame_rate.split("/").map(Number);
    return (
      stream.codec_name === "h264" &&
      stream.width === width &&
      stream.height === (width * 9) / 16 &&
      Number(stream.nb_frames) === count &&
      Math.abs(a / b - fps) < 0.01
    );
  } catch {
    return false;
  }
}
function makeEntry(name, jobs) {
  const imports = [
    "import React from 'react'",
    "import {registerRoot,Composition} from 'remotion'",
    "import {Stage} from '../../engine/stage'",
  ];
  const comps = jobs.map(({ data }, i) => {
    imports.push(
      "import Scene" +
        i +
        ' from "../../projects/' +
        name +
        "/" +
        data.chapter.id +
        '"',
    );
    return (
      '<Composition id="Film-' +
      data.chapter.id +
      '" width={1920} height={1080} fps={' +
      data.fps +
      "} durationInFrames={" +
      data.chapter.frames +
      "} component={()=> <Stage Scene={Scene" +
      i +
      "} data={" +
      JSON.stringify(data) +
      " as any}/>}/>"
    );
  });
  return (
    imports.join("\n") + "\nregisterRoot(()=> <>" + comps.join("\n") + "</>)"
  );
}
async function draw(name, jobs, mode, work, concurrency) {
  const entryPoint = path.join(work, "entry.tsx");
  save(entryPoint, makeEntry(name, jobs));
  const serveUrl = await bundle({
    entryPoint,
    outDir: path.join(work, "bundle"),
    enableCaching: true,
  });
  const browserExecutable = [
    process.env.MUSE_BROWSER,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
  ].find((f) => f && fs.existsSync(f));
  const browser = await openBrowser("chrome", { browserExecutable });
  try {
    const opts = { puppeteerInstance: browser, browserExecutable };
    const compositions = await getCompositions(serveUrl, opts);
    for (const { data, file } of jobs) {
      console.log("Rendering", data.chapter.id, data.chapter.frames, "frames");
      const composition = compositions.find(
        (c) => c.id === "Film-" + data.chapter.id,
      );
      const temp = path.join(work, "current.mp4");
      await renderMedia({
        ...opts,
        composition,
        serveUrl,
        codec: "h264",
        muted: true,
        scale: widths[mode] / 1920,
        outputLocation: temp,
        concurrency,
        crf: mode === "final" ? 17 : 23,
        overwrite: true,
      });
      if (!valid(temp, data.chapter.frames, widths[mode], data.fps))
        throw Error("Bad chapter " + data.chapter.id);
      fs.renameSync(temp, file);
    }
  } finally {
    await browser.close({ silent: true });
  }
}
export function qa(file, plan, width, out) {
  const { doc, frames } = plan,
    info = probe(file);
  if (
    !valid(file, frames, width, doc.fps) ||
    !info.streams.some((t) => t.codec_name === "aac") ||
    Math.abs(info.format.duration - frames / doc.fps) > 0.1
  )
    throw Error("Output failed stream or duration check");
  const warnings = [...plan.warnings];
  const log = runWithLog(file);
  const pictureChecks = log
    .split(/\r?\n/)
    .filter((line) => /black_start:|freeze_start:/.test(line))
    .map((line) => line.slice(line.indexOf("]") + 1).trim());
  if (pictureChecks.length)
    warnings.push("Review dark or held shots. Artistic holds are allowed.");
  const loudness = log.match(/I:\s+(-?[\d.]+) LUFS/)?.[1];
  if (!plan.tracks.length)
    warnings.push("Silent preview: no audio tracks supplied");
  else if (!loudness || Math.abs(Number(loudness) + 16) > 1)
    warnings.push("Check loudness: " + loudness + " LUFS");
  if (
    doc.speech !== false &&
    !plan.tracks.some((t) => t.kind === "voice") &&
    plan.cues.length
  )
    warnings.push("Captions present without a voice track");
  const count = Math.min(24, frames);
  const times = Array.from({ length: count }, (_, i) =>
    Math.round((i * (frames - 1)) / Math.max(1, count - 1)),
  );
  ff([
    "-i",
    file,
    "-vf",
    "select=" +
      times.map((i) => "eq(n\\," + i + ")").join("+") +
      ",scale=256:144,tile=4x" +
      Math.ceil(count / 4),
    "-frames:v",
    "1",
    path.join(out, "sheet.jpg"),
  ]);
  return {
    width,
    height: (width * 9) / 16,
    frames,
    seconds: frames / doc.fps,
    fps: doc.fps,
    loudnessLUFS: loudness ? Number(loudness) : null,
    warnings,
    sampledFrames: times,
    pictureChecks,
  };
}
function runWithLog(file) {
  const p = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-nostats",
      "-nostdin",
      "-i",
      file,
      "-map",
      "0:a:0",
      "-map",
      "0:v:0",
      "-vf",
      "scale=160:90,blackdetect=d=1:pix_th=0.05,freezedetect=n=-55dB:d=6",
      "-af",
      "ebur128=framelog=quiet",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", windowsHide: true },
  );
  if (p.status !== 0) throw Error(p.stderr);
  return p.stderr;
}
export async function render(
  name,
  { mode = "draft", jobs, force = false, record = false } = {},
) {
  if (!Object.hasOwn(widths, mode))
    throw Error("Expected draft, preview or final");
  const concurrency = Number(
    jobs ??
      Math.max(
        1,
        Math.min(
          8,
          os.availableParallelism() - 1,
          Math.floor(os.freemem() / 1.5e9),
        ),
      ),
  );
  if (!Number.isInteger(concurrency) || concurrency < 1)
    throw Error("Invalid jobs");
  const { dir, plan, profile, sources, checks, pendingWork } = inspect(name);
  if (pendingWork.length && (mode === "final" || record))
    throw Error(
      "Finish the rehearsal before final or record. See docs/V51.md.\n" +
        pendingWork.join("\n"),
    );
  const { shared, revision } = fingerprints(dir, plan);
  const native = ["skia", "skia-gl"].includes(plan.doc.renderer);

  const out = resolve("out", name, mode),
    cache = resolve(".muse", "cache", name),
    work = resolve(".muse", randomUUID());
  for (const d of [cache, work, out]) fs.mkdirSync(d, { recursive: true });
  const engine = hash(
    [
      "engine/stage.tsx",
      "engine/actors.tsx",
      "engine/cinema.tsx",
      "engine/figure.tsx",
      "engine/studio.py",
      "engine/motion.ts",
      "package-lock.json",
    ]
      .map((f) => read(resolve(f)))
      .concat(
        makeEntry.toString(),
        draw.toString(),

        read(resolve("muse/raster.mjs")),
        native ? read(resolve("engine/native.py")) : "",
      ),
  );
  const all = plan.doc.chapters.map((c) => {
    const data = dataFor(plan.doc, c, profile);
    const file = path.join(
      cache,
      renderKey(data, sources[c.id], mode, [engine, shared]) + ".mp4",
    );
    return { data, file };
  });
  const pending = all.filter(
    ({ file, data }) =>
      force ||
      !fs.existsSync(file) ||
      (native && !fs.existsSync(file + ".json")) ||
      !valid(file, data.chapter.frames, widths[mode], data.fps),
  );
  console.log(
    "Cached",
    all.length - pending.length,
    "of",
    all.length,
    "chapters. Jobs",
    concurrency,
  );
  try {
    if (pending.length && native) {
      nativeDraw(dir, pending, widths[mode], work);
      for (const j of pending)
        if (!valid(j.file, j.data.chapter.frames, widths[mode], j.data.fps))
          throw Error("Invalid native chapter");
    } else if (pending.length)
      await draw(name, pending, mode, work, concurrency);
    const list = path.join(work, "concat.txt"),
      picture = path.join(work, "picture.mp4"),
      temp = path.join(work, "mixed.mp4");
    save(
      list,
      all
        .map(
          ({ file }) =>
            "file '../cache/" + name + "/" + path.basename(file) + "'",
        )
        .join("\n") + "\n",
    );
    ff([
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      list,
      "-c:v",
      "copy",
      "-an",
      picture,
    ]);
    mix(dir, plan, picture, temp);
    const report = qa(temp, plan, widths[mode], out);
    const rows = records(
      name,
      plan,
      samples(temp, plan.shots, plan.doc.fps),
      sources,
    );
    report.edit = editorial(plan);
    report.visual = visualCheck(
      ff(
        [
          "-i",
          temp,
          "-vf",
          "fps=2,scale=64:36:flags=area,format=gray",
          "-f",
          "rawvideo",
          "pipe:1",
        ],
        true,
      ),
      plan,
    );
    report.warnings.push(...pendingWork);
    report.revision = revision;
    report.continuity = checks;
    report.art = artReview(temp, plan);
    report.graphics = all.map((j) => ({
      chapter: j.data.chapter.id,
      encoder: probe(j.file).streams[0].tags?.encoder,
      renderer: native ? json(j.file + ".json").renderer : "Remotion",
    }));
    report.repetition = compare(rows, history(name));
    report.rendered = pending.map((j) => j.data.chapter.id);
    report.chapterCount = all.length;
    save(path.join(out, "captions.srt"), srt(plan.cues, plan.doc.fps));
    save(path.join(out, "qa.json"), report);
    save(path.join(out, "review.md"), reviewMap(plan, report));
    fs.renameSync(temp, path.join(out, "film.mp4"));
    if (record || mode === "final") remember(name, rows);
    console.log(
      "Saved",
      out,
      report.warnings,
      report.repetition.length,
      "similarity notices",
    );
    return report;
  } finally {
    if (
      path.dirname(work) === resolve(".muse") &&
      /^[a-f0-9-]{36}$/.test(path.basename(work))
    )
      fs.rmSync(work, { recursive: true, force: true });
  }
}
