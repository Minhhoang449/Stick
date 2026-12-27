"""Local, trusted Python art modules only. Skia raster canvas and FFmpeg."""

from pathlib import Path
import os, sys, subprocess, json, importlib.util
import numpy as np
import skia as sk


def main(spec):
    config = json.loads(Path(spec).read_text(encoding="utf8"))
    directory = Path(config["dir"])
    w = config["width"]
    h = w * 9 // 16
    module = importlib.util.spec_from_file_location("art", directory / "art.py")
    art = importlib.util.module_from_spec(module)
    module.loader.exec_module(art)
    pixels = np.zeros((h, w, 4), dtype=np.uint8)
    surface = sk.Surface(pixels, colorType=sk.kRGBA_8888_ColorType)
    cv = surface.getCanvas()
    cv.scale(w / 1920, w / 1920)
    preview = config.get("preview")
    font = sk.Font(sk.Typeface.MakeFromName("Segoe UI", sk.FontStyle.Bold()), 53)
    for job in config["jobs"]:
        data = job["data"]
        chapter = data["chapter"]
        fps = data["fps"]
        dest = Path(job["file"])
        temp = dest.with_suffix(".part.mp4")
        if not preview:
            proc = subprocess.Popen(
                [
                    "ffmpeg",
                    "-loglevel",
                    "error",
                    "-y",
                    "-f",
                    "rawvideo",
                    "-pix_fmt",
                    "rgba",
                    "-s",
                    f"{w}x{h}",
                    "-r",
                    str(fps),
                    "-i",
                    "pipe:0",
                    "-vf",
                    "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
                    "-colorspace",
                    "bt709",
                    "-color_trc",
                    "bt709",
                    "-color_primaries",
                    "bt709",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "veryfast",
                    "-crf",
                    "17",
                    "-g",
                    str(fps * 2),
                    "-movflags",
                    "faststart",
                    str(temp),
                ],
                stdin=subprocess.PIPE,
            )
        start = 0
        try:
            for shot in data["shots"]:
                frames = shot["frames"]
                indices = (
                    range(frames) if not preview else [int(frames * p) for p in preview]
                )
                for j in indices:
                    frame = start + j
                    cv.clear(0xFF101733)
                    cv.save()
                    art.paint(cv, shot, j, frame, fps, data)
                    cv.restore()
                    q = next(
                        (q for q in data["cues"] if q["start"] <= frame < q["end"]),
                        None,
                    )
                    if q:
                        text = q["text"]
                        font.setSize(53)
                        if font.measureText(text) > 1670:
                            font.setSize(53 * 1670 / font.measureText(text))
                        x = (1920 - font.measureText(text)) / 2
                        for off, col in [(3, 0xC000081C), (0, 0xFFFFFBEE)]:
                            cv.drawString(
                                text,
                                x,
                                992 + off,
                                font,
                                sk.Paint(AntiAlias=True, Color=col),
                            )
                    surface.flushAndSubmit()
                    if preview:
                        surface.makeImageSnapshot().save(
                            str(dest / (shot["id"] + "-" + str(j) + ".jpg")),
                            sk.kJPEG,
                            94,
                        )
                    else:
                        proc.stdin.write(memoryview(pixels).cast("B"))
                start += frames
        finally:
            if not preview:
                proc.stdin.close()
                status = proc.wait()
        if not preview:
            if status:
                raise RuntimeError("FFmpeg CPU encoder failed")
            os.replace(temp, dest)
            Path(str(dest) + ".json").write_text(
                json.dumps(dict(renderer="Skia CPU", encoder="libx264", frames=start))
            )
            print(chapter["id"], start, flush=True)


if __name__ == "__main__":
    main(sys.argv[1])
