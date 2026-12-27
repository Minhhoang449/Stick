import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { root, resolve, hash, json, read, local, brand } from "./core.mjs";

export const reference = "outputs/Borrowed-Light-720p.mp4";

export function typecheck(dir, plan) {
  if (["skia", "skia-gl"].includes(plan.doc.renderer)) return;
  const config = json(resolve("tsconfig.json"));
  const options = ts.convertCompilerOptionsFromJson(
    config.compilerOptions,
    root,
  ).options;
  const roots = plan.doc.chapters.map((c) => path.join(dir, c.id + ".tsx"));
  const program = ts.createProgram(roots, options);
  const errors = ts.getPreEmitDiagnostics(program);
  if (errors.length)
    throw Error(
      ts.formatDiagnostics(errors.slice(0, 12), {
        getCanonicalFileName: (f) => f,
        getCurrentDirectory: () => root,
        getNewLine: () => "\n",
      }),
    );
}

// Hash shared inputs once. Separate chapter bodies keep ordinary edits local.
function files(dir, skip = new Set()) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const f = path.join(dir, entry.name);
      if (skip.has(f) || entry.isSymbolicLink()) return [];
      if (entry.isDirectory())
        return ["node_modules", ".git", "__pycache__", ".muse"].includes(
          entry.name,
        )
          ? []
          : files(f, skip);
      if (!entry.isFile() || /\.(md|part|pyc)$/i.test(f)) return [];
      return [[path.relative(root, f), hash(fs.readFileSync(f))]];
    });
}
export function fingerprints(dir, plan) {
  const scenes = plan.doc.chapters.map((c) => path.join(dir, c.id + ".tsx"));
  const skip = new Set([
    ...scenes,
    ...["brief.json", "film.json", "direction.json", "audio"].map((n) =>
      path.join(dir, n),
    ),
  ]);
  // A chapter may double as another chapter's imported component.
  const sceneCode = scenes
    .filter((f) => fs.existsSync(f))
    .map((f) => [f, read(f)]);
  for (const [g, code] of sceneCode)
    for (const item of ts.preProcessFile(code).importedFiles) {
      if (!item.fileName.startsWith(".")) continue;
      const target = path.resolve(path.dirname(g), item.fileName);
      skip.delete(target + ".tsx");
      if (target.endsWith(".tsx")) skip.delete(target);
    }
  const shared = hash([
    files(resolve("engine")),
    files(resolve("channels")),
    files(resolve("assets")),
    files(dir, skip),
    read(resolve("package-lock.json")),
  ]);
  const revision = hash([
    shared,
    files(resolve("muse")),
    plan.doc,
    ...sceneCode.map(([, code]) => code),
    ...["brief.json", "direction.json"]
      .map((n) => path.join(dir, n))
      .filter((f) => fs.existsSync(f))
      .map(read),
    ...[...new Set(plan.tracks.map((t) => local(dir, t.file)))].map((f) =>
      hash(fs.readFileSync(f)),
    ),
    hash(fs.readFileSync(resolve(reference))),
  ]);
  return { shared, revision };
}

export function directionFor(profile, topic) {
  return {
    channel: profile.id,
    topic,
    reference,
    mascot: profile.mascot,
    premise: "",
    setting: "",
    prop: "",
    action: "",
    ending: "",
    cast: { host: profile.continuity },
  };
}
const filled = (v) => typeof v === "string" && v.trim().length > 0;
export function delivery(dir, plan, sources) {
  const file = path.join(dir, "direction.json");
  const briefFile = path.join(dir, "brief.json");
  const brief = fs.existsSync(briefFile) ? json(briefFile) : {};
  const problems = [];
  if (plan.doc.practice)
    problems.push(
      "Rehearsal only. Replace practice content, then set practice to false.",
    );
  const template = read(resolve("templates/start/opening.tsx"));
  const compact = (s) => s.replace(/\s/g, "");
  for (const [id, code] of Object.entries(sources)) {
    if (
      compact(code) === compact(template) ||
      code.includes("M162 0V660M0 300H324")
    )
      problems.push(id + ": Replace the starter window set in the scene code.");
  }
  for (const s of plan.shots) {
    const at = s.chapter + "/" + s.id;
    if (compact(String(s.path)) === "M-85-45L83-52L10438L-6261Z")
      problems.push(
        at +
          ": Replace the practice shape in film.json or draw a new PROP and remove its unused path.",
      );
    else if (s.idea.includes("Replace the practice object"))
      problems.push(at + ": Rewrite the rehearsal idea in film.json.");
  }
  if (
    plan.shots.length === 2 &&
    plan.shots[0].id === "lift" &&
    plan.shots[1].id === "reaction" &&
    JSON.stringify(plan.shots.map((s) => [s.target, s.destination])) ===
      "[[[962,475],[1210,278]],[[1210,278],[1220,242]]]"
  )
    problems.push(
      "Replace the two rehearsal trajectories with your own blocking.",
    );
  const direction = fs.existsSync(file) ? json(file) : {};
  if (brief.workflow === "5.1" || fs.existsSync(file)) {
    if (
      direction.channel !== plan.doc.channel ||
      direction.topic !== plan.doc.topic ||
      (brief.channel && brief.channel !== plan.doc.channel) ||
      (brief.topic && brief.topic !== plan.doc.topic)
    )
      problems.push(
        "Align topic and channel in direction.json, film.json and brief.json.",
      );
    const missing = ["premise", "setting", "prop", "action", "ending"].filter(
      (k) => !filled(direction[k]),
    );
    if (missing.length)
      problems.push(
        "Write your own choices in direction.json • " + missing.join(", "),
      );
  }
  if (
    brief.seconds &&
    Math.abs(plan.frames / plan.doc.fps - brief.seconds) >
      brief.seconds * 0.15 &&
    !filled(direction.durationReason) &&
    !filled(brief.durationReason)
  )
    problems.push(
      "Check duration against " +
        brief.seconds +
        "s. Explain an intentional cut in direction.json durationReason.",
    );
  return problems;
}

export function continuity(plan, direction = {}) {
  const flags = [],
    state = new Map();
  const host = brand(plan.doc.channel).continuity;
  if (direction.cast?.host)
    for (const [key, value] of Object.entries(host)) {
      const look = direction.cast.host;
      if (
        look[key] !== undefined &&
        look[key] !== value &&
        !filled(look.changeReason)
      )
        flags.push({
          shot: plan.shots[0].chapter + "/" + plan.shots[0].id,
          second: 0,
          detail: "Check host " + key + " against channel profile • " + value,
        });
    }
  for (const s of plan.shots) {
    const shot = s.chapter + "/" + s.id;
    const warn = (detail) =>
      flags.push({ shot, second: s.start / plan.doc.fps, detail });
    for (const [id, look] of Object.entries(s.cast ?? {})) {
      if (!look || typeof look !== "object" || Array.isArray(look))
        throw Error(shot + " cast." + id + " needs an object");
      const prior = state.get(id) ?? {
        ...(id === "host" ? host : {}),
        ...direction.cast?.[id],
      };
      for (const k of ["gender", "hair", "outfit", "prop", "hand"]) {
        if (
          look[k] !== undefined &&
          prior[k] !== undefined &&
          look[k] !== prior[k] &&
          !filled(look.changeReason)
        )
          warn(
            id +
              " " +
              k +
              " changed from " +
              prior[k] +
              " to " +
              look[k] +
              ". Check the cut or describe the change in changeReason.",
          );
      }
      state.set(id, { ...prior, ...look });
    }
    if (
      /\b(pan|push|tilt|zoom|tracking|dolly|roll)\b/i.test(s.camera) &&
      Array.isArray(s.from) &&
      JSON.stringify(s.from) === JSON.stringify(s.to) &&
      !s.holdReason
    )
      warn(
        "Moving camera label with identical lens endpoints. Check the actual camera path.",
      );
  }
  return flags;
}
