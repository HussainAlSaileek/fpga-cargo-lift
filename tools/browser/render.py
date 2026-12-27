"""Assemble the simulator into one offline HTML file."""
import base64
import hashlib
import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
repo = here.parents[1]
work = Path(sys.argv[1]).resolve()

def encoded(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")

def read(name):
    return (here / name).read_text(encoding="utf-8")

manifest = json.loads((work / "inputs.json").read_text())
for name, digest in manifest.items():
    if hashlib.sha256((repo / "ise" / name).read_bytes()).hexdigest() != digest:
        raise ValueError("Use this checkout's ise directory to keep source and model in sync")
sources = [repo / "ise" / name for name in manifest]
sources += sorted((repo / "ise").glob("*.ucf"))
sources += sorted((repo / "sim/original").glob("*.v"))
files = {path.name: encoded(path) for path in sources}
images = {key: "data:image/" + ("jpeg" if key == "sketch" else "png") +
          ";base64," + encoded(repo / "assets" / filename) for key, filename in
          dict(sketch="state-sketch.jpeg", travel="travel.png", doors="doors.png", blink="blink.png").items()}
script = read("engine.js").replace("// EXPLORER_AND_LESSONS", read("explore.js") + "\n" + read("guide.js"))
page = read("template.html")
for key, value in dict(STYLE=read("style.css"), LIFT="<figure>" + read("shaft.svg") + "</figure>",
                       sketch=images["sketch"], WASM=encoded(work / "lift.wasm"), FILES=json.dumps(files),
                       IMAGES=json.dumps(images), SCRIPT=script, NOTICE=read("NOTICE.txt")).items():
    assert page.count("@@" + key + "@@") == 1, key
    page = page.replace("@@" + key + "@@", value)
(work / "index.html").write_text(page, encoding="utf-8")

