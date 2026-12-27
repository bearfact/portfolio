#!/usr/bin/env python3
"""Draws public/digger-sprite.png, the worker used by the homepage intro.

Usage: python3 scripts/generate-digger-sprite.py   (requires Pillow)

Every frame is a pose: a hip position, a torso lean, two feet and a shovel.
Knees and elbows are solved from those, and the parts are stamped back to
front, each with its own 1px outline. Frame order and size must match the
constants at the top of app/ui/intro.tsx.
"""
import math
from pathlib import Path

from PIL import Image

W, H = 64, 64
GROUND = 58  # y of the ground line within a frame

OUTLINE = (34, 24, 40)
SKIN = ((250, 200, 152), (214, 146, 104))
HAIR = ((122, 74, 44), (84, 48, 34))
CAP = ((252, 202, 70), (214, 146, 40))
SHIRT = ((214, 66, 58), (152, 38, 48))
DENIM = ((86, 134, 206), (56, 92, 160))
DENIM_FAR = ((52, 84, 148), (38, 62, 116))
BOOT = ((168, 108, 58), (116, 70, 42))
WOOD = ((206, 150, 90), (150, 100, 58))
STEEL = ((214, 224, 232), (138, 152, 172))
BRASS = (255, 224, 120)


def new():
    return Image.new("RGBA", (W, H), (0, 0, 0, 0))


def put(im, x, y, c):
    x, y = round(x), round(y)
    if 0 <= x < W and 0 <= y < H:
        im.putpixel((x, y), (*c, 255))


def rect(im, x, y, w, h, c):
    for j in range(h):
        for i in range(w):
            put(im, x + i, y + j, c)


def limb(im, points, size, tones):
    """Stamp a square brush along a polyline: shadow, then a lit upper-left."""
    for inset, tone in ((0, tones[1]), (1, tones[0])):
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))))
            for k in range(n + 1):
                x = round(x0 + (x1 - x0) * k / n) - size // 2
                y = round(y0 + (y1 - y0) * k / n) - size // 2
                rect(im, x, y, size - inset, size - inset, tone)


def outlined(im):
    out = im.copy()
    a = im.getchannel("A").load()
    for y in range(H):
        for x in range(W):
            if a[x, y]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + dx < W and 0 <= y + dy < H and a[x + dx, y + dy]:
                    out.putpixel((x, y), (*OUTLINE, 255))
                    break
    return out


def joint(a, b, l1, l2, bend):
    """Middle joint of a two-bone limb from a to b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = max(0.01, min(math.hypot(dx, dy), l1 + l2 - 0.01))
    base = math.atan2(dy, dx)
    cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
    ang = base + bend * math.acos(max(-1, min(1, cos)))
    return a[0] + l1 * math.cos(ang), a[1] + l1 * math.sin(ang)


def leg(hip, foot, tones):
    im = new()
    ankle = (foot[0], foot[1] - 4)
    limb(im, [hip, joint(hip, ankle, 8, 8, -1), ankle], 5, tones)
    x, y = round(foot[0]), round(foot[1])
    rect(im, x - 3, y - 4, 5, 2, BOOT[0])
    rect(im, x - 3, y - 2, 8, 1, BOOT[0])
    rect(im, x - 3, y - 1, 8, 1, BOOT[1])
    return outlined(im)


def arm(shoulder, hand, far=False):
    im = new()
    tones = (SHIRT[1], (112, 28, 42)) if far else SHIRT
    limb(im, [shoulder, joint(shoulder, hand, 7, 8, 1), hand], 4, tones)
    for y in range(0, H, 4):  # plaid stripes
        for x in range(W):
            if im.getpixel((x, y))[3]:
                put(im, x, y, tones[1])
    x, y = round(hand[0]), round(hand[1])
    rect(im, x - 2, y - 2, 4, 4, SKIN[1] if far else SKIN[0])
    if not far:
        rect(im, x - 2, y + 1, 4, 1, SKIN[1])
    return outlined(im)


def torso(hip, lean):
    im = new()
    hx, hy = hip
    for j in range(16):  # rows from the hip upward, sheared by the lean
        x = round(hx - 6 + lean * j / 15)
        y = round(hy + 2 - j)
        width = 12 if 2 < j < 14 else 11
        for i in range(width):
            shade = 1 if i < 3 or j == 0 else 0
            # plaid shirt
            c = SHIRT[1] if (i % 4 == 1 or j % 4 == 1) else SHIRT[shade]
            if j < 7 or (j < 12 and i >= 5):  # trousers and bib
                c = DENIM[shade]
            elif i in (6, 7):  # strap
                c = DENIM[1]
            if j == 11 and i in (6, 7):
                c = BRASS
            if j in (7, 8) and 8 <= i <= 10:  # bib pocket
                c = DENIM[1]
            put(im, x + i, y, c)
    return outlined(im)


def head(hip, lean, dy=0):
    im = new()
    x = round(hip[0] - 5 + lean * 1.15)
    y = round(hip[1] - 25 + dy)
    rect(im, x + 3, y + 10, 5, 3, SKIN[1])  # neck
    rect(im, x, y + 3, 11, 8, SKIN[0])
    rect(im, x + 1, y + 10, 9, 1, SKIN[1])
    rect(im, x, y + 3, 3, 6, HAIR[0])
    rect(im, x, y + 7, 2, 3, HAIR[1])
    rect(im, x + 3, y + 6, 2, 2, SKIN[1])  # ear
    rect(im, x + 11, y + 6, 1, 2, SKIN[0])  # nose
    rect(im, x + 8, y + 5, 1, 3, OUTLINE)  # eye
    rect(im, x + 8, y + 9, 2, 1, SKIN[1])  # mouth
    rect(im, x + 1, y - 1, 9, 1, CAP[0])
    rect(im, x, y, 11, 3, CAP[0])
    rect(im, x, y, 2, 3, CAP[1])
    rect(im, x, y + 3, 16, 1, CAP[1])  # brim
    rect(im, x + 10, y + 2, 6, 1, CAP[0])
    return outlined(im)


def shovel(tip, angle):
    """tip: end of the blade; angle: direction from blade to handle, degrees."""
    im = new()
    ux, uy = math.cos(math.radians(angle)), -math.sin(math.radians(angle))

    def at(d, side=0.0):
        return tip[0] + ux * d - uy * side, tip[1] + uy * d + ux * side

    for k in range(16, 72):  # shaft
        for s, c in ((0.5, WOOD[1]), (-0.5, WOOD[0])):
            put(im, *at(k / 2, s), c)
    for s in range(-6, 7):  # grip
        put(im, *at(36, s / 2), WOOD[1])
        put(im, *at(37, s / 2), WOOD[0])
    for k in range(0, 23):  # blade, tapering to the tip
        half = min(4.0, 1.2 + k * 0.32)
        for s in range(-8, 9):
            if abs(s / 2) <= half:
                put(im, *at(k / 2, s / 2), STEEL[0] if s < 2 else STEEL[1])
    return outlined(im), at


def frame(hip, lean, near, far, tip, angle, grips, over=True, bob=0):
    """grips: distances along the shovel held by the (near, far) hand."""
    tool, at = shovel(tip, angle)
    shoulder = (hip[0] + lean * 0.85, hip[1] - 10)
    im = new()
    if grips[1] is not None:
        im.alpha_composite(arm((shoulder[0] + 3, shoulder[1]), at(grips[1]), True))
    else:
        im.alpha_composite(arm((shoulder[0] + 2, shoulder[1]), (hip[0] + 6, hip[1] + 1), True))
    im.alpha_composite(leg((hip[0] + 2, hip[1] + 1), far, DENIM_FAR))
    if not over:
        im.alpha_composite(tool)
    im.alpha_composite(leg((hip[0] - 2, hip[1] + 1), near, DENIM))
    im.alpha_composite(torso(hip, lean))
    im.alpha_composite(head(hip, lean, bob))
    if over:
        im.alpha_composite(tool)
    im.alpha_composite(arm((shoulder[0] - 1, shoulder[1]), at(grips[0])))
    # Anything pushed below the ground line is buried.
    for y in range(GROUND, H):
        for x in range(W):
            im.putpixel((x, y), (0, 0, 0, 0))
    return im


G = GROUND
CARRY = dict(angle=-42, grips=(32, None), over=False)


def carry(hip, near, far, bob=0):
    return frame(hip, 1, near, far, (hip[0] - 17, hip[1] - 28), bob=bob, **CARRY)


def frames():
    out = [carry((24, G - 18), (21, G), (27, G))]
    for i in range(6):  # walk
        def foot(phase):
            p = phase % 1
            if p < 0.5:  # planted, sliding back
                return 24 + 8 - 32 * p, G
            q = (p - 0.5) * 2
            return 24 - 8 + 16 * q, G - 5 * math.sin(math.pi * q)

        up = abs(math.sin(2 * math.pi * i / 6)) * 1.6
        out.append(carry((24, G - 17 - up), foot(i / 6), foot(i / 6 + 0.5)))
    stance = dict(near=(18, G), far=(30, G))
    out += [
        frame((23, G - 17), 3, tip=(51, G - 6), angle=147, grips=(31, 18), **stance),
        frame((25, G - 15), 7, tip=(47, G + 5), angle=122, grips=(31, 19), **stance),
        frame((25, G - 13), 9, tip=(47, G + 8), angle=134, grips=(32, 20), **stance),
        frame((23, G - 15), 5, tip=(51, G - 8), angle=164, grips=(31, 18), **stance),
        frame((22, G - 17), 1, tip=(49, G - 26), angle=205, grips=(30, 17), **stance),
        # lift: low, waist, chest
        frame((23, G - 13), 8, tip=(52, G + 1), angle=158, grips=(32, 19), **stance),
        frame((22, G - 15), 4, tip=(52, G - 13), angle=172, grips=(32, 19), **stance),
        frame((22, G - 18), 0, tip=(51, G - 27), angle=192, grips=(31, 18), **stance),
        # hop
        carry((24, G - 20), (19, G - 5), (30, G - 8), -1),
    ]
    return out


def main():
    all_frames = frames()
    sheet = Image.new("RGBA", (W * len(all_frames), H), (0, 0, 0, 0))
    for i, im in enumerate(all_frames):
        sheet.paste(im, (i * W, 0))
    path = Path(__file__).resolve().parent.parent / "public" / "digger-sprite.png"
    sheet.save(path, optimize=True)
    print(f"{path}: {len(all_frames)} frames of {W}x{H}")


if __name__ == "__main__":
    main()
