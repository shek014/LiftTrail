#!/usr/bin/env python3
"""Renders the 3D exercise figures into GIFs in the app's assets.

The figures are drawn with three.js in a web browser, so this starts a small local web server and
asks you to open a page. The page renders every frame and sends it back here, and this script turns
each exercise's frames into a GIF with ImageMagick.

Usage:
    tools/figures/render.py                 Render every exercise in exercises.js.
    tools/figures/render.py goblet_squat    Render only some.
    tools/figures/render.py --preview       Serve the live preview page without rendering anything.
    tools/figures/render.py --style=grey    Draw the older shaded grey look instead of line drawings.
    tools/figures/render.py --out=DIR       Save the GIFs somewhere other than the app's assets.

Needs ImageMagick and any recent web browser. The figures are made from scratch for LiftTrail and
are covered by the app's own license.
"""

import http.server
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.parse
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent.parent / "app" / "src" / "main" / "assets" / "exercise_figures"
PORT = 8765

END_DELAY = 45  # Hundredths of a second to hold the start and end of the movement.
MOVE_DELAY = 8  # Hundredths of a second for each frame in between.
COLORS = 8


def flatten_frame(frame: Path, palette: Path) -> Path:
    """Turns a frame into a few greys with a clear background.

    GIFs can't be partly transparent, so every pixel becomes either solid or clear. The colours are
    taken without blending in any background, so the soft edges stay dark and don't leave a light
    fringe on a dark page.
    """
    out = frame.with_suffix(".gif.png")
    subprocess.run([
        "magick", str(frame), "-write", "mpr:frame", "+delete",
        "(", "mpr:frame", "-alpha", "off", "-colorspace", "Gray", "-dither", "None", "-remap", str(palette), ")",
        "(", "mpr:frame", "-alpha", "extract", "-threshold", "50%", ")",
        "-alpha", "off", "-compose", "CopyOpacity", "-composite", str(out),
    ], check=True)
    return out


def build_gif(frames: list[Path], target: Path) -> None:
    """Plays the frames forward and back, pausing at each end."""
    palette = frames[0].parent / "palette.png"
    greys = [f"xc:gray({round(i * 100 / (COLORS - 1))}%)" for i in range(COLORS)]
    subprocess.run(["magick", *greys, "+append", "-colorspace", "Gray", str(palette)], check=True)
    flat = [flatten_frame(f, palette) for f in frames]
    sequence = flat + flat[-2:0:-1]
    args = ["magick", "-dispose", "Background"]
    for i, frame in enumerate(sequence):
        at_end = i == 0 or i == len(flat) - 1
        args += ["-delay", str(END_DELAY if at_end else MOVE_DELAY), str(frame)]
    args += ["-loop", "0", "-layers", "OptimizePlus", str(target)]
    subprocess.run(args, check=True)


def main() -> None:
    preview = "--preview" in sys.argv
    ids = [a for a in sys.argv[1:] if not a.startswith("--")]
    options = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    output = Path(options["out"]).resolve() if "out" in options else OUTPUT
    output.mkdir(parents=True, exist_ok=True)
    work = Path(tempfile.mkdtemp(prefix="lifttrail-figures-"))
    finished = threading.Event()
    built = []

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(HERE), **kwargs)

        def log_message(self, *args):
            pass

        def end_headers(self):
            self.send_header("Cache-Control", "no-store")  # Always load the latest poses.
            super().end_headers()

        def do_POST(self):
            url = urllib.parse.urlparse(self.path)
            query = urllib.parse.parse_qs(url.query)
            if url.path == "/finished":
                finished.set()
                self.send_response(204)
                self.end_headers()
                return
            exercise = query["id"][0]
            if not exercise.replace("_", "").isalnum():
                self.send_error(400)
                return
            body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
            folder = work / exercise
            folder.mkdir(exist_ok=True)
            if url.path == "/frame":
                (folder / f"{int(query['n'][0]):03d}.png").write_bytes(body)
            elif url.path == "/done":
                target = output / f"{exercise}.gif"
                build_gif(sorted(folder.glob("[0-9][0-9][0-9].png")), target)
                built.append(target)
                print(f"  {target.name}  {target.stat().st_size // 1024} KB", flush=True)
            self.send_response(204)
            self.end_headers()

    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    page = f"http://127.0.0.1:{PORT}/index.html"
    if preview:
        print(f"Open {page} to see the figures. Press Ctrl+C to stop.")
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            return
    query = "?render" + (f"&ids={','.join(ids)}" if ids else "")
    if "style" in options:
        query += f"&style={urllib.parse.quote(options['style'])}"
    print(f"Open {page}{query} in a web browser to render. Waiting…", flush=True)
    try:
        finished.wait()
    except KeyboardInterrupt:
        pass
    server.shutdown()
    shutil.rmtree(work, ignore_errors=True)
    print(f"Rendered {len(built)} animations into {output}.")


if __name__ == "__main__":
    main()
