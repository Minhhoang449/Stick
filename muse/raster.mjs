import path from "node:path";
import { resolve, save, run } from "./core.mjs";

export function nativeDraw(dir, jobs, width, work) {
  const spec = path.join(work, "jobs.json");
  save(spec, { jobs, width, dir });
  const py = process.env.MUSE_CINEMA_PYTHON || process.env.PYTHON || "python";
  const message = run(py, ["-I", resolve("engine/native.py"), spec]);
  console.log(message.trim());
}
