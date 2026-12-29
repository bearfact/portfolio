#!/usr/bin/env python3
"""Draws the soil for /projects: public/dirt-{1,2,3}.png, their jagged top
edges public/dirt-edge-{1,2,3}.png, and the dug-out public/dirt-shaft.png.

Usage: python3 scripts/generate-dirt.py   (requires Pillow)

Every image tiles seamlessly and is shown at 3x in app/ui/dig.module.css.
"""
import random
from pathlib import Path

from PIL import Image

SIZE = 160
EDGE = 7
SHAFT_W = 56
OUT = Path(__file__).resolve().parent.parent / "public"

# base, dark speck, light speck, pebble, pebble highlight; top layer first
LAYERS = [
    ("#4d3126", "#40281f", "#5a3a2c", "#6b4430", "#8a5a3a"),
    ("#33211c", "#291a17", "#3e2922", "#4d3126", "#6b4430"),
    ("#1f1518", "#181013", "#291c20", "#352529", "#4a363b"),
]


def rgb(h):
    return tuple(int(h[i : i + 2], 16) for i in (1, 3, 5)) + (255,)


def tile(colors, rng):
    base, dark, light, pebble, shine = map(rgb, colors)
    im = Image.new("RGBA", (SIZE, SIZE), base)
    put = lambda x, y, c: im.putpixel((x % SIZE, y % SIZE), c)
    for _ in range(440):  # short horizontal flecks read as packed soil
        x, y = rng.randrange(SIZE), rng.randrange(SIZE)
        c = dark if rng.random() < 0.6 else light
        for i in range(rng.randint(1, 4)):
            put(x + i, y, c)
    for _ in range(15):
        x, y, w = rng.randrange(SIZE), rng.randrange(SIZE), rng.randint(3, 6)
        if rng.random() < 0.6:
            w, top = rng.randint(2, 4), pebble  # most are small and dull
        else:
            top = shine
        for i in range(w):
            put(x + i, y, top if i < w - 1 else pebble)
            put(x + i, y + 1, pebble)
            if 0 < i < w - 1:
                put(x + i, y + 2, pebble)
            put(x + i, y + (3 if 0 < i < w - 1 else 2), dark)
    return im


def walk(rng, length, low, high):
    """A random walk that ends where it began, so the edge tiles."""
    while True:
        v = [rng.randint(low, high)]
        while len(v) < length:
            n = v[-1] + rng.choice((0, 0, 0, 0, -1, 1))
            v.append(max(low, min(high, n)))
        if abs(v[0] - v[-1]) <= 1:
            return v


def edge(colors, rng):
    base, _, light, _, shine = map(rgb, colors)
    im = Image.new("RGBA", (SIZE, EDGE), (0, 0, 0, 0))
    for x, h in enumerate(walk(rng, SIZE, 1, EDGE - 1)):
        for y in range(EDGE - h, EDGE):
            im.putpixel((x, y), shine if y == EDGE - h else light if y == EDGE - h + 1 else base)
    return im


def shaft(rng):
    im = Image.new("RGBA", (SHAFT_W, SIZE), rgb("#0b0706"))
    for flip in (False, True):
        for y, d in enumerate(walk(rng, SIZE, 0, 3)):
            for x in range(d + 2):
                c = (0, 0, 0, 0) if x < d else rgb("#1c110e")
                im.putpixel((SHAFT_W - 1 - x if flip else x, y), c)
    return im


rng = random.Random(7)
for n, colors in enumerate(LAYERS, 1):
    tile(colors, rng).save(OUT / f"dirt-{n}.png", optimize=True)
    edge(colors, rng).save(OUT / f"dirt-edge-{n}.png", optimize=True)
shaft(rng).save(OUT / "dirt-shaft.png", optimize=True)
