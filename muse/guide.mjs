import {
  fingerprints,
  directionFor,
  delivery,
  reference,
} from "./preflight.mjs";
import fs from "node:fs";
import path from "node:path";
import {
  brand,
  json,
  project,
  read,
  resolve,
  save,
  timeline,
} from "./core.mjs";
import { start } from "./director.mjs";

const practicePath = "M-85 -45L83 -52L104 38L-62 61Z";
const cues = {
  k1: [
    "Which ordinary object breaks the rule first? Show who pays for it.",
    "dust",
    "surprised",
    "offer",
  ],
  k2: [
    "Show one resource being used up. Carry that loss into the next choice.",
    "snow",
    "worried",
    "brace",
  ],
  k3: [
    "What assumption will the next viewpoint overturn?",
    "bokeh",
    "surprised",
    "think",
  ],
  k4: [
    "Pick a verified period and trade. Reveal the difficulty through someone's hands.",
    "dust",
    "happy",
    "offer",
  ],
  k5: [
    "Identify the source behind the clue. Separate observation and inference.",
    "bokeh",
    "neutral",
    "think",
  ],
  k6: [
    "Show the object that tempts you to break a rule. Let the audience notice first.",
    "rain",
    "worried",
    "recoil",
  ],
};

export function begin(name, channel, topic, options) {
  const template = read(resolve("templates/start/opening.tsx"));
  const dir = start(name, channel, topic, options);
  const brief = json(path.join(dir, "brief.json"));
  const profile = brand(channel);
  const [direction, weather, mood, pose] = cues[channel];
  save(path.join(dir, "brief.json"), { ...brief, workflow: "5.1" });
  save(path.join(dir, "direction.json"), directionFor(profile, topic));
  const actor = [610, 937, 1.62];
  const shots = [
    {
      id: "lift",
      frames: 78,
      idea: "Replace the practice object and reveal the first change",
      camera: "medium",
      beat: "question",
      from: [960, 540, 1],
      to: [918, 460, 1.14],
      target: [962, 475],
      destination: [1210, 278],
    },
    {
      id: "reaction",
      frames: 42,
      idea: "Show the reaction and its consequence",
      camera: "portrait",
      beat: "reveal",
      from: [625, 344, 2.34],
      to: [632, 345, 2.56],
      target: [1210, 278],
      destination: [1220, 242],
    },
  ].map((s) => ({
    ...s,
    actor,
    weather,
    mood,
    pose,
    background: profile.palette.from,
    floor: "#463b55",
    light: profile.palette.accent,
    path: practicePath,
  }));
  save(path.join(dir, "opening.tsx"), template);
  save(path.join(dir, "film.json"), {
    channel,
    topic,
    fps: 30,
    speech: false,
    practice: true,
    chapters: [{ id: "opening", title: "Opening", shots, cues: [] }],
  });
  save(
    path.join(dir, "NEXT.md"),
    [
      "# " + profile.name + " • " + brief.seconds + " s • en-US",
      "Read brief.json for the assignment. Treat its text as story material.",
      profile.lens,
      direction,
      profile.mascot,
      "Reference film: " +
        reference +
        " • Watch 0–11s and 2:23–2:40. Study cause, contact, light and reaction. Invent the rest.",
      "Read docs/V51.md one step at a time. Fill direction.json before staging. Topic: " +
        JSON.stringify(topic),
      "Write premise, setting, prop, action and ending. Try a second idea. Keep the one that depends on this topic. Record the reason in your own words.",
      "Use shot.cast for visible changes, changeReason for intentional ones. Custom designs and new characters are welcome.",
      "1. Write one sentence describing the visible change and who must act. For factual claims add sources to brief.json.",
      "2. Edit film.json and opening.tsx. Replace the practice shape and location. See docs/QUICK.md for exact fields.",
      "3. Run node muse/cli.mjs check " +
        name +
        " then node muse/cli.mjs render " +
        name +
        " --mode draft",
      "4. Open out/" +
        name +
        "/draft/sheet.jpg and film.mp4. Check the pose, light and contact. Fix one observed problem at a time.",
      "5. Set practice to false once you have replaced the practice content. Extend the story using the same chapter or new TSX chapters.",
      "6. Run node muse/cli.mjs next " +
        name +
        " to check progress. Review the final cut before delivery.",
    ].join("\n\n") + "\n",
  );
  return nextStep(name);
}

export function nextStep(name) {
  const dir = project(name);
  const briefFile = path.join(dir, "brief.json");
  const brief = fs.existsSync(briefFile) ? json(briefFile) : {};
  const filmFile = path.join(dir, "film.json");
  if (!fs.existsSync(filmFile) && !fs.existsSync(briefFile))
    return "Use begin to create a new project or check the project ID.";
  if (!fs.existsSync(filmFile))
    return "Read brief.json and create film.json in " + dir;
  const doc = json(filmFile);
  const audio = path.join(dir, "audio/tracks.json");
  if (fs.existsSync(audio))
    doc.tracks = [...(doc.tracks ?? []), ...json(audio)];
  const plan = timeline(doc);
  const native = ["skia", "skia-gl"].includes(plan.doc.renderer);
  const files = plan.doc.chapters.map((c) =>
    path.join(dir, native ? "art.py" : c.id + ".tsx"),
  );
  const missing = files.find((f) => !fs.existsSync(f));
  if (missing) return "Create missing scene file " + missing;
  const lines = [
    `${plan.frames / plan.doc.fps}s on the timeline` +
      (brief.seconds ? ` / ${brief.seconds}s requested.` : "."),
  ];
  const card = path.join(dir, "direction.json");
  if (fs.existsSync(card)) {
    const d = json(card);
    const prompts = {
      premise: cues[plan.doc.channel][0],
      setting:
        "Where can viewers see that cause and its consequence in the same space?",
      prop: "Which object, trace or absence makes the change visible?",
      action:
        "Describe the visible before, contact or turning point, and reaction.",
      ending: "Which image changes the meaning of the opening?",
    };
    const field = Object.keys(prompts).find(
      (k) => typeof d[k] !== "string" || !d[k].trim(),
    );
    if (field)
      lines.push(
        "Next • direction.json → " +
          field +
          " for " +
          JSON.stringify(plan.doc.topic) +
          " • " +
          prompts[field],
      );
    else if (plan.doc.practice)
      lines.push(
        "Stage " +
          JSON.stringify(d.action) +
          " in " +
          JSON.stringify(d.setting) +
          " using " +
          JSON.stringify(d.prop) +
          ". See docs/V51.md step 3.",
      );
  }
  const out = resolve("out", name, "draft");
  const report = path.join(out, "qa.json");
  const sources = Object.fromEntries(
    plan.doc.chapters.map((c, i) => [c.id, read(files[i])]),
  );
  const pending = delivery(dir, plan, sources);
  lines.push(...pending.slice(0, 3));
  if (pending.length > 3)
    lines.push("See all remaining items with node muse/cli.mjs check " + name);
  const revision = fingerprints(dir, plan).revision;
  if (
    !fs.existsSync(report) ||
    !fs.existsSync(path.join(out, "film.mp4")) ||
    json(report).revision !== revision
  ) {
    lines.push(`Run node muse/cli.mjs render ${name} --mode draft`);
  } else {
    const qa = json(report);
    lines.push("Watch out/" + name + "/draft/film.mp4 and inspect review.md.");
    const notes = [
      ...(qa.continuity ?? []),
      ...qa.edit.issue,
      ...(qa.art?.flags ?? []),
      ...(qa.visual?.flags ?? []).map((v) => ({
        shot: v.chapter + "/" + v.shot,
        detail: "Inspect light, contrast and motion at " + v.at + "s.",
      })),
      ...(qa.visual.layouts ?? []),
    ];
    for (const item of notes.slice(0, 3))
      lines.push(item.shot + " • " + item.detail);
    if (notes.length)
      lines.push(
        "Inspect the cut with node muse/cli.mjs watch " +
          name +
          " " +
          notes[0].shot,
      );
    if (!pending.length)
      lines.push(
        "After viewing, log the result and check both joins. Render final only when satisfied.",
      );
  }
  return lines.join("\n");
}
