import fs from "node:fs";
import path from "node:path";
import { ff, resolve, save, run } from "./core.mjs";

export function nativeDraw(dir, jobs, width, work) {
  const spec = path.join(work, "jobs.json");
  save(spec, { jobs, width, dir });
  const py =
    process.env.MUSE_CINEMA_PYTHON ||
    resolve(".muse/cinema/Scripts/python.exe");
  const message = run(py, ["-I", resolve("engine/native.py"), spec]);
  console.log(message.trim());
}
export function encodeSequence(folder, fps, out) {
  const first = fs
    .readdirSync(folder)
    .filter((p) => p.endsWith(".jpeg") || p.endsWith(".jpg"))
    .sort()[0];
  const m = first?.match(/^(.*?)(\d+)(\.jpe?g)$/);
  if (!m) throw Error("No frame sequence found for GPU encoding");
  const pattern = m[1] + "%0" + m[2].length + "d" + m[3];
  ff([
    "-framerate",
    String(fps),
    "-start_number",
    String(Number(m[2])),
    "-i",
    path.join(folder, pattern),
    "-c:v",
    "h264_nvenc",
    "-preset",
    "p5",
    "-rc",
    "vbr",
    "-cq",
    "16",
    "-b:v",
    "0",
    "-pix_fmt",
    "yuv420p",
    out,
  ]);
}
