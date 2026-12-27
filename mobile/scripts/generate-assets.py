#!/usr/bin/env python3
"""Generate Uber Tradies store icons and splash assets."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
INK = (18, 33, 28, 255)
FOREST = (27, 94, 69, 255)
CREAM = (244, 239, 230, 255)
ORANGE = (228, 87, 14, 255)
WHITE = (255, 255, 255, 255)


def font(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", size)


def draw_mark(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], fill: tuple[int, int, int, int]) -> None:
    left, top, right, bottom = box
    width = right - left
    height = bottom - top
    radius = int(min(width, height) * 0.18)
    draw.rounded_rectangle(box, radius=radius, fill=fill)
    mark = font(int(height * 0.38))
    text = "UT"
    bbox = draw.textbbox((0, 0), text, font=mark)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = left + (width - tw) / 2 - bbox[0]
    y = top + (height - th) / 2 - bbox[1]
    draw.text((x, y), text, font=mark, fill=ORANGE)


def save_rgb(image: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.convert("RGB").save(path, format="PNG", optimize=True)


def save_rgba(image: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.convert("RGBA").save(path, format="PNG", optimize=True)


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)

    icon = Image.new("RGBA", (1024, 1024), INK)
    draw_mark(ImageDraw.Draw(icon), (0, 0, 1024, 1024), INK)
    save_rgb(icon, ASSETS / "icon.png")

    adaptive_bg = Image.new("RGBA", (1024, 1024), INK)
    save_rgb(adaptive_bg, ASSETS / "adaptive-icon-background.png")

    adaptive_fg = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    # Keep the mark inside Android's 66% safe zone.
    draw_mark(ImageDraw.Draw(adaptive_fg), (176, 176, 848, 848), INK)
    save_rgba(adaptive_fg, ASSETS / "adaptive-icon.png")

    mono = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    mono_draw = ImageDraw.Draw(mono)
    mark = font(280)
    bbox = mono_draw.textbbox((0, 0), "UT", font=mark)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    mono_draw.text(((1024 - tw) / 2 - bbox[0], (1024 - th) / 2 - bbox[1]), "UT", font=mark, fill=WHITE)
    save_rgba(mono, ASSETS / "adaptive-icon-monochrome.png")

    splash = Image.new("RGBA", (1284, 2778), CREAM)
    splash_draw = ImageDraw.Draw(splash)
    draw_mark(splash_draw, (392, 1089, 892, 1589), INK)
    title = font(72)
    subtitle = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 36)
    title_box = splash_draw.textbbox((0, 0), "Uber Tradies", font=title)
    splash_draw.text(
        ((1284 - (title_box[2] - title_box[0])) / 2, 1640),
        "Uber Tradies",
        font=title,
        fill=INK,
    )
    sub_box = splash_draw.textbbox((0, 0), "UBERTRADIES PTY LTD", font=subtitle)
    splash_draw.text(
        ((1284 - (sub_box[2] - sub_box[0])) / 2, 1736),
        "UBERTRADIES PTY LTD",
        font=subtitle,
        fill=FOREST,
    )
    save_rgb(splash, ASSETS / "splash.png")

    splash_icon = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    draw_mark(ImageDraw.Draw(splash_icon), (112, 112, 912, 912), INK)
    save_rgba(splash_icon, ASSETS / "splash-icon.png")

    favicon = icon.resize((48, 48), Image.Resampling.LANCZOS)
    save_rgb(favicon, ASSETS / "favicon.png")

    print("Wrote store assets to", ASSETS)


if __name__ == "__main__":
    main()
