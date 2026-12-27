import { begin, nextStep } from "./guide.mjs";
import { editorial } from "./edit.mjs";
import { parseArgs } from "node:util";
import { brand, project } from "./core.mjs";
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
      const { plan, sources } = inspect(name);
      const findings = compare(records(name, plan, [], sources), history(name));
      console.log({
        duration: plan.frames / plan.doc.fps,
        shots: plan.shots.length,
        warnings: plan.warnings,
        findings,
        edit: editorial(plan),
      });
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
    case "render":
      await render(name, v);
      break;
    default:
      console.log(
        'npm run muse -- channels | begin ID k1 "Topic" [--seconds 720] | next ID | new ID k1 "Topic" [--seconds 720] | direct ID | accept ID --reviewed | voice ID CHAPTER FILE [TRANSCRIPT] | tts ID CHAPTER VOICE_ID | conform ID CHAPTER TRANSCRIPT [--lead 0] | check ID | render ID --mode draft|preview|final',
      );
      if (cmd) process.exitCode = 1;
  }
} catch (e) {
  console.error(e.stack, e.cause ?? "");
  process.exitCode = 1;
}
