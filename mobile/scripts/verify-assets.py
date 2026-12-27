#!/usr/bin/env python3
"""Verify App Store and Play icon dimensions and iOS alpha rules."""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

CHECKS = [
    ("icon.png", (1024, 1024), "RGB"),
    ("adaptive-icon.png", (1024, 1024), "RGBA"),
    ("adaptive-icon-background.png", (1024, 1024), "RGB"),
    ("adaptive-icon-monochrome.png", (1024, 1024), "RGBA"),
    ("splash.png", (1284, 2778), "RGB"),
    ("splash-icon.png", (1024, 1024), "RGBA"),
    ("favicon.png", (48, 48), "RGB"),
]


def main() -> int:
    failures: list[str] = []
    for name, size, mode in CHECKS:
        path = ASSETS / name
        if not path.exists():
            failures.append(f"missing {name}")
            continue
        with Image.open(path) as image:
            if image.size != size:
                failures.append(f"{name} size {image.size} != {size}")
            if mode == "RGB" and image.mode not in {"RGB", "L"}:
                failures.append(f"{name} mode {image.mode} must be RGB with no alpha")
            if name == "icon.png" and "A" in image.mode:
                failures.append("icon.png must not contain an alpha channel")
            extrema = image.getextrema()
            if image.mode == "RGB" and all(channel == (0, 0) or channel == (255, 255) for channel in extrema[:3]):
                failures.append(f"{name} looks blank")
    if failures:
        print("Asset verification failed:")
        for item in failures:
            print(" -", item)
        return 1
    print("All mobile store assets passed dimension and colour-mode checks.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
