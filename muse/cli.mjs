import { fingerprints } from "./preflight.mjs";
import { begin, nextStep } from "./guide.mjs";
import { editorial } from "./edit.mjs";
import { parseArgs } from "node:util";
import { brand, project, ff, json, resolve } from "./core.mjs";
import { start, direct, accept } from "./director.mjs";
import { history, records, compare } from "./memory.mjs";
import { narration, tts, conform } from "./audio.mjs";
import { render, inspect } from "./render.mjs";

const options = Object.fromEntries(
  ["mode", "jobs", "only", "redraw", "notes", "seconds", "model", "lead"].map(
    (k) => [k, { type: "string" }],
  ),
);
for (const key of ["reviewed", "replace", "force", "record"])
  options[key] = { type: "boolean" };
const {
  values: v,
  positionals: [cmd, name, ...args],
} = parseArgs({ options, allowPositionals: true });
try {
  switch (cmd) {
    case "channels":
      for (let i = 1; i <= 6; i++) {
        const c = brand("k" + i);
        console.log(c.id, c.name, "—", c.niche);
      }
      break;
    case "begin":
      console.log(begin(name, args[0], args.slice(1).join(" "), v));
      break;
    case "next":
      console.log(nextStep(name));
      break;
    case "new":
      console.log(start(name, args[0], args.slice(1).join(" "), v));
      break;
    case "direct":
      if (v.only && !["outline", "plan"].includes(v.only))
        throw Error("Use --only outline or --only plan");
      await direct(name, v);
      break;
    case "accept":
      accept(name, v.reviewed, v.replace);
      break;
    case "check": {
      const { plan, sources, checks, pendingWork } = inspect(name);
      const findings = compare(records(name, plan, [], sources), history(name));
      console.dir(
        {
          beforeFinal: pendingWork,
          continuity: checks,
          duration: plan.frames / plan.doc.fps,
          shots: plan.shots.length,
          warnings: plan.warnings,
          findings,
          edit: editorial(plan),
        },
        { depth: null },
      );
      break;
    }
    case "conform":
      console.log(
        conform(project(name), args[0], args[1], Number(v.lead ?? 0)),
      );
      break;
    case "voice":
      narration(project(name), args[0], args[1], args[2], Number(v.lead ?? 0));
      break;
    case "tts":
      tts(project(name), args[0], args[1], v.model);
      break;
    case "watch": {
      const { dir, plan } = inspect(name);
      const s = plan.shots.find((s) => s.chapter + "/" + s.id === args[0]);
      if (!s) throw Error("Use watch ID chapter/shot from review.md");
      const mode = v.mode ?? "draft";
      if (!["preview", "draft", "final"].includes(mode))
        throw Error("Unknown mode");
      const out = resolve("out", name, mode);
      const qa = json(resolve(out, "qa.json"));
      const revision = fingerprints(dir, plan).revision;
      if (qa.revision !== revision)
        throw Error("Stale render. Run render " + name + " --mode " + mode);
      const a = Math.max(0, s.start - plan.doc.fps),
        b = Math.min(plan.frames, s.start + s.frames + plan.doc.fps);
      const clip = resolve(
        out,
        s.chapter + "_" + s.id + "_" + revision.slice(0, 10) + ".mp4",
      );
      ff([
        "-ss",
        String(a / plan.doc.fps),
        "-i",
        resolve(out, "film.mp4"),
        "-t",
        String((b - a) / plan.doc.fps),
        "-c:v",
        "libx264",
        "-crf",
        "16",
        "-c:a",
        "aac",
        clip,
      ]);
      console.log(
        clip,
        "Shot starts at",
        (s.start - a) / plan.doc.fps,
        "s in clip. Compare both joins and log your decision.",
      );
      break;
    }
    case "render":
      await render(name, v);
      break;
    default:
      console.log(
        'npm run muse -- channels | begin ID k1 "Topic" [--seconds 720] | next ID | new ID k1 "Topic" [--seconds 720] | direct ID | accept ID --reviewed | voice ID CHAPTER FILE [TRANSCRIPT] | tts ID CHAPTER VOICE_ID | conform ID CHAPTER TRANSCRIPT [--lead 0] | check ID | watch ID chapter/shot | render ID --mode draft|preview|final',
      );
      if (cmd) process.exitCode = 1;
  }
} catch (e) {
  console.error(e.stack, e.cause ?? "");
  process.exitCode = 1;
}
