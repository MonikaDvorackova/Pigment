#!/usr/bin/env python3
"""Build pigmentlab.net.

    python3 site/build.py      # writes docs/

    site/index.template.html    the landing page
    site/guide.template.html    the docs
    site/head.html, foot.html   shared by both, same for theme.css, site.js and icons.svg
    site/assets, site/fonts     copied to docs/assets as they are, with .github/social-preview.png

The version number comes from Cargo.toml, so run this after a release bump too. Nothing on
the pages loads from another host, except YouTube once someone presses play.

Where the pictures come from: logo.webp and favicon.png are cut out of packaging/icons.
app.webm, its poster app.webp and page-*.webp are the real app with sample profiles.
video-*.webp are pictures from the two YouTube videos.

Edit things in here, run this, commit docs/ with it. docs/ is what ships.
"""
import pathlib
import re
import shutil
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent
OUT = REPO / "docs"
ASSETS = OUT / "assets"
PAGES = {"index.template.html": "index.html", "guide.template.html": "guide.html"}


def read(name: str) -> str:
    return (HERE / name).read_text(encoding="utf-8").strip()


def main() -> int:
    version = re.search(r'^version = "(.+?)"', (REPO / "Cargo.toml").read_text(), re.M).group(1)
    # head first, it has the theme token in it
    parts = [("__HEAD__", read("head.html")), ("__THEME__", read("theme.css")), ("__SCRIPT__", read("site.js")),
             ("__ICONS__", read("icons.svg")), ("__FOOT__", read("foot.html")), ("__VERSION__", version)]

    shutil.rmtree(ASSETS, ignore_errors=True)
    ASSETS.mkdir(parents=True)
    files = [*(HERE / "assets").iterdir(), *(HERE / "fonts").iterdir(), REPO / ".github/social-preview.png"]
    for f in files:
        shutil.copyfile(f, ASSETS / f.name)

    print(f"Building pigmentlab.net, v{version}:")
    for src, dst in PAGES.items():
        html = read(src) + "\n"
        for token, value in parts:
            html = html.replace(token, value)
        left = set(re.findall(r"__[A-Z_]+__", html))
        gone = {a for a in re.findall(r"assets/[\w.-]+", html) if not (OUT / a).exists()}
        if left or gone:
            raise SystemExit(f"{src}: leftover tokens {left or '-'}, missing files {gone or '-'}")
        (OUT / dst).write_text(html, encoding="utf-8")
        print(f"  docs/{dst}  {len(html.encode()) / 1024:.0f} KB")
    print(f"  docs/assets/  {len(files)} files, {sum(f.stat().st_size for f in ASSETS.iterdir()) / 1024:.0f} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
