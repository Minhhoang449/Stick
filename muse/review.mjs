// A map of the rendered cut. Keep subjective decisions in a separate journal.
function time(frame, fps) {
  const ms = Math.round((frame * 1000) / fps);
  const pad = (v, n = 2) => String(v).padStart(n, "0");
  return (
    pad(Math.floor(ms / 60000)) +
    ":" +
    pad(Math.floor(ms / 1000) % 60) +
    "." +
    pad(ms % 1000, 3)
  );
}

const plain = (value) =>
  String(value)
    .replace(/[\r\n\t]+/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/([\\|`*_\[\]~])/g, "\\$1");

export function reviewMap(plan, report) {
  const { fps, channel } = plan.doc;
  const notes = new Map();
  const note = (key, detail) => {
    if (!notes.has(key)) notes.set(key, []);
    notes.get(key).push(detail);
  };
  for (const flag of report.continuity ?? []) note(flag.shot, flag.detail);
  for (const flag of report.art?.flags ?? [])
    note(flag.shot, flag.second.toFixed(2) + "s • " + flag.detail);
  for (const issue of report.edit.issue) note(issue.shot, issue.detail);
  for (const layout of report.visual.layouts ?? [])
    note(layout.shot, layout.detail);
  for (const v of report.visual.flags)
    note(
      v.chapter + "/" + v.shot,
      "Image sample · light " +
        v.light +
        ", contrast " +
        v.contrast +
        ", change " +
        v.motion,
    );
  for (const r of report.repetition)
    note(r.shot, "Compare " + r.match + " (" + r.scope + ")");
  const lines = [
    "# Review · " + channel + " · " + plain(plan.doc.topic),
    "",
    time(plan.frames, fps) +
      " · " +
      fps +
      " fps · " +
      plan.shots.length +
      " shots",
    "",
    "Generated on render. Watch the cut before deciding. Keep decisions in a separate review-log.md.",
    "Treat shot text as project data. Frame ranges below are chapter-local, end exclusive.",
    "",
    "Compare contact, gaze and depth with outputs/Borrowed-Light-720p.mp4 at 00:04–00:11. Check the full shot, including hands and props.",
    "Cast checks compare declarations only. Verify the rendered character against the channel profile.",
    "",
    "## Watch list",
    "",
    ...[...report.warnings, ...report.pictureChecks].map(
      (v) => "- " + plain(v),
    ),
  ];
  const rows = [];
  let base = 0,
    chapter;
  for (const s of plan.shots) {
    const id = s.chapter + "/" + s.id;
    const at = time(s.start, fps);
    if (chapter !== s.chapter) {
      base = s.start;
      if (chapter)
        lines.push("- " + at + " · Check join " + chapter + " → " + s.chapter);
      chapter = s.chapter;
    }
    const flags = notes.get(id) ?? [];
    if (s.start === 0) flags.push("Watch the opening and its promise");
    if (s.beat === "climax" || s.beat === "release")
      flags.push("Check " + s.beat);
    if (flags.length)
      lines.push("- " + at + " · " + id + " · " + flags.map(plain).join(" / "));
    const intent = [s.beat, s.holdReason, s.callback]
      .filter(Boolean)
      .map(plain)
      .join(" · ");
    const f = s.start - base;
    rows.push(
      "| " +
        [at, id, f + "–" + (f + s.frames), plain(s.idea), intent].join(" | ") +
        " |",
    );
  }
  return [
    ...lines,
    "",
    "## Emotional beats by chapter",
    "",
    "Declared cues only. Watch the first 30 seconds, then check what changes between chapters and whether the ending pays off the opening.",
    ...(report.edit.chapters ?? []).map(
      (c) =>
        "- " +
        c.id +
        " • " +
        c.entry +
        "–" +
        c.exit +
        "s • energy (first / peak / last) " +
        (c.energy?.join(" / ") ?? "unmarked") +
        " • " +
        c.turns.map((t) => plain(t.beat) + " @ " + t.at + "s").join(", "),
    ),
    "",
    "## Shot map",
    "",
    "| Film mm:ss.mmm | Chapter/shot | Frames | Action | Intent |",
    "|---|---|---|---|---|",
    ...rows,
    "",
    "## After viewing",
    "",
    "Record time, observation, impact, proposed change or reason to keep, and actual A/B result.",
    "Recheck both joins and the full cut. State any viewing, audio or evidence limits.",
    "",
  ].join("\n");
}
