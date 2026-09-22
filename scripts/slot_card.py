#!/usr/bin/env python3
"""
Compose the thumbnail for a slot game card: two official game screens in
their phone frames, over a blurred backdrop of the game's own art.

Why not a page capture: mShots and every other screenshot service land on
amigogaming.com's age-gate popup, so a capture shows a modal, not a game. The
studio publishes proper screenshots for every title — the game page's asset
slider, already framed as phones with transparent corners — and the card is
built from those.

The layout is the one the first two cards (Fortune Balloons, Football Hits)
were composed with, measured off them so a new card lines up with the old
ones in the grid: 760x570, phones 254px wide with their top edge 19px down,
36px apart, centred; the main reels screen on the left and a Big Win on the
right.

Usage:
    python scripts/slot_card.py <work id> <reels screen> <big win screen> <backdrop>

The screens are the game page's slider images (portrait PNG/WebP with
transparency around the phone); the backdrop is any wide piece of the
game's art — the page header frame works well. Writes public/shots/<id>.jpg.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "shots")

CARD_W, CARD_H = 760, 570
PHONE_W = 254
PHONE_TOP = 19
PHONE_GAP = 36
#: how soft and how dim the backdrop is: enough to read as the game's colours
#: and not enough to compete with the phones in front of it
BLUR = 20
DIM = 0.72
QUALITY = 86


def phone(path):
    """A screen cut to its phone, the transparent margin around it dropped."""
    im = Image.open(path).convert("RGBA")
    alpha = np.asarray(im)[:, :, 3]
    rows = np.nonzero((alpha > 200).any(axis=1))[0]
    cols = np.nonzero((alpha > 200).any(axis=0))[0]
    im = im.crop((int(cols[0]), int(rows[0]), int(cols[-1]) + 1, int(rows[-1]) + 1))
    h = round(im.height * PHONE_W / im.width)
    return im.resize((PHONE_W, h), Image.LANCZOS)


def backdrop(path):
    """The game's art, covering the card, blurred and dimmed."""
    im = Image.open(path).convert("RGB")
    k = max(CARD_W / im.width, CARD_H / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x0 = (im.width - CARD_W) // 2
    y0 = (im.height - CARD_H) // 2
    im = im.crop((x0, y0, x0 + CARD_W, y0 + CARD_H))
    im = im.filter(ImageFilter.GaussianBlur(BLUR))
    return ImageEnhance.Brightness(im).enhance(DIM)


def main():
    if len(sys.argv) != 5:
        print(__doc__)
        raise SystemExit(2)
    work_id, reels, big_win, art = sys.argv[1:]
    card = backdrop(art).convert("RGBA")
    left = (CARD_W - (2 * PHONE_W + PHONE_GAP)) // 2
    for i, screen in enumerate((reels, big_win)):
        p = phone(screen)
        if PHONE_TOP + p.height > CARD_H:
            raise SystemExit(f"{screen}: the phone is {p.height}px tall and does not fit")
        card.alpha_composite(p, (left + i * (PHONE_W + PHONE_GAP), PHONE_TOP))
    os.makedirs(OUT, exist_ok=True)
    dst = os.path.join(OUT, f"{work_id}.jpg")
    card.convert("RGB").save(dst, "JPEG", quality=QUALITY, optimize=True, progressive=True)
    print(f"{dst}  {os.path.getsize(dst) // 1024} kB")


if __name__ == "__main__":
    main()
