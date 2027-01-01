#!/usr/bin/env python3
"""Draws public/digger-sprite.png, the worker used by the homepage intro and /trivia,
and the site icons: app/favicon.ico, app/icon.png, app/apple-icon.png and
public/icon-512.png (used by app/manifest.webmanifest).

Usage: python3 scripts/generate-digger-sprite.py   (requires Pillow)

Every frame is a pose: a hip position, a torso lean, two feet and a shovel.
Knees and elbows are solved from those, and the parts are stamped back to
front, each with its own 1px outline. Frame order and size must match the
constants at the top of app/ui/digger.ts.
"""
import math
from pathlib import Path

from PIL import Image

W, H = 64, 64
GROUND = 58  # y of the ground line within a frame


def rainbow(t, shade=1.0):
    """d3's interpolateRainbow, the source of the cursor animation's colors.

    app/ui/colors.ts samples it in steps of 0.01, so any t with two decimals
    is a color the cursor blocks really use. shade < 1 darkens it.
    """
    ts = abs(t - 0.5)
    h = math.radians(360 * t - 100 + 120)
    s = 1.5 - 1.5 * ts
    l = 0.8 - 0.9 * ts
    a = s * l * (1 - l)
    cos, sin = math.cos(h), math.sin(h)
    rgb = (
        l + a * (-0.14861 * cos + 1.78277 * sin),
        l + a * (-0.29227 * cos - 0.90649 * sin),
        l + a * (1.97294 * cos),
    )
    return tuple(round(255 * shade * max(0, min(1, c))) for c in rgb)


# (lit, shadow) pairs. Shadows slide along the rainbow as well as darkening.
OUTLINE = (34, 18, 52)
SKIN = ((250, 200, 152), (214, 146, 104))
HAIR = ((122, 74, 44), (84, 48, 34))
CAP = (rainbow(0.50), rainbow(0.56, 0.8))  # lime
BRIM = (rainbow(0.18), rainbow(0.13, 0.8))  # hot pink
SHIRT = (rainbow(0.18), rainbow(0.09, 0.85))  # hot pink into magenta
SHIRT_FAR = (rainbow(0.12, 0.85), rainbow(0.05, 0.7))
CHECK = rainbow(0.42)  # yellow stripe on the shirt
DENIM = (rainbow(0.74), rainbow(0.83, 0.8))  # teal into blue
DENIM_FAR = (rainbow(0.86, 0.75), rainbow(0.92, 0.65))
BOOT = (rainbow(0.02), rainbow(0.00, 0.65))  # purple
WOOD = ((206, 150, 90), (150, 100, 58))
STEEL = ((214, 224, 232), (138, 152, 172))
BRASS = rainbow(0.42)
APPLE_BG = (107, 68, 48)  # DIRT[1] in app/ui/digger.ts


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
    tones = SHIRT_FAR if far else SHIRT
    limb(im, [shoulder, joint(shoulder, hand, 7, 8, 1), hand], 4, tones)
    for y in range(0, H, 4):  # plaid stripes
        for x in range(W):
            if im.getpixel((x, y))[3]:
                put(im, x, y, tones[1] if far else CHECK)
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
            c = CHECK if j % 4 == 1 else SHIRT[1 if i % 4 == 1 else shade]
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


def head(hip, lean, dy=0, face="right"):
    """face: right, blink, or the head-shake's sad (right), front and left."""
    im = new()
    x = round(hip[0] - 5 + lean * 1.15)
    y = round(hip[1] - 25 + dy)
    if face == "front":
        return head_front(im, x, y)
    rect(im, x + 3, y + 10, 5, 3, SKIN[1])  # neck
    rect(im, x, y + 3, 11, 8, SKIN[0])
    rect(im, x + 1, y + 10, 9, 1, SKIN[1])
    rect(im, x, y + 3, 3, 6, HAIR[0])
    rect(im, x, y + 7, 2, 3, HAIR[1])
    rect(im, x + 3, y + 6, 2, 2, SKIN[1])  # ear
    rect(im, x + 11, y + 6, 1, 2, SKIN[0])  # nose
    if face == "blink":
        rect(im, x + 7, y + 7, 3, 1, OUTLINE)
    else:
        rect(im, x + 8, y + 5, 1, 3, OUTLINE)  # eye
    if face in ("sad", "left"):  # a frown: flat, with the corner turned down
        rect(im, x + 8, y + 8, 3, 1, HAIR[1])
        rect(im, x + 7, y + 9, 1, 1, HAIR[1])
    else:
        rect(im, x + 8, y + 9, 2, 1, SKIN[1])  # mouth
    rect(im, x + 1, y - 1, 9, 1, CAP[0])
    rect(im, x, y, 11, 3, CAP[0])
    rect(im, x, y, 2, 3, CAP[1])
    rect(im, x, y + 3, 16, 1, BRIM[1])  # brim
    rect(im, x + 10, y + 2, 6, 1, BRIM[0])
    if face == "left":  # mirrored about the middle of the skull
        flipped = new()
        flipped.paste(im.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (2 * x + 11 - W, 0))
        im = flipped
    return outlined(im)


def head_front(im, x, y):
    rect(im, x + 3, y + 10, 5, 3, SKIN[1])  # neck
    rect(im, x, y + 3, 11, 8, SKIN[0])
    rect(im, x + 1, y + 10, 9, 1, SKIN[1])
    for side in (x, x + 10):
        rect(im, side, y + 4, 1, 4, HAIR[0])
    for eye in (x + 3, x + 7):
        rect(im, eye, y + 5, 1, 3, OUTLINE)
    rect(im, x + 4, y + 8, 3, 1, HAIR[1])  # frown
    rect(im, x + 3, y + 9, 1, 1, HAIR[1])
    rect(im, x + 7, y + 9, 1, 1, HAIR[1])
    rect(im, x + 1, y - 1, 9, 1, CAP[0])
    rect(im, x, y, 11, 3, CAP[0])
    rect(im, x, y, 2, 3, CAP[1])
    rect(im, x - 1, y + 2, 13, 1, BRIM[0])
    rect(im, x - 1, y + 3, 13, 1, BRIM[1])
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


def frame(hip, lean, near, far, tip, angle, grips, over=True, bob=0, face="right"):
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
    im.alpha_composite(head(hip, lean, bob, face))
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


def carry(hip, near, far, bob=0, face="right"):
    tip = (hip[0] - 17, hip[1] - 28)
    return frame(hip, 1, near, far, tip, bob=bob, face=face, **CARRY)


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
        # blink
        carry((24, G - 18), (21, G), (27, G), face="blink"),
        # cheer: the shovel pumped overhead
        frame((24, G - 17), 0, tip=(49, 10), angle=228, grips=(20, None), over=False, **stance),
        frame((24, G - 18), -1, tip=(48, 3), angle=234, grips=(20, None), over=False, **stance),
        # head-shake, leaning on the planted shovel: right, front, left
        *(
            frame((23, G - 17), 1, tip=(41, G + 5), angle=94, grips=(31, 26), bob=1, face=face, **stance)
            for face in ("sad", "front", "left")
        ),
    ]
    return out


def save_icons(idle, app, public):
    """The idle worker, showing less of him the smaller the icon gets."""
    full = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
    full.paste(idle.crop((5, 10, 39, 58)), (7, 0))
    bust = idle.crop((5, 10, 37, 42))
    # 16px: only the head, with two columns taken out of the cap's brim to fit
    skull = head((24, G - 18), 1).crop((19, 13, 37, 29))
    small = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    small.paste(skull.crop((0, 0, 14, 16)), (0, 0))
    small.paste(skull.crop((16, 0, 18, 16)), (14, 0))
    full.save(
        app / "favicon.ico",
        sizes=[(16, 16), (32, 32), (48, 48)],
        append_images=[small, bust],
    )
    bust.resize((192, 192), Image.Resampling.NEAREST).save(app / "icon.png", optimize=True)
    bust.resize((512, 512), Image.Resampling.NEAREST).save(public / "icon-512.png", optimize=True)
    # iOS fills transparency with black and rounds the corners, so this one gets
    # a background, and the bust stands on its bottom edge.
    apple = Image.new("RGBA", (180, 180), (*APPLE_BG, 255))
    wide = idle.crop((5, 10, 39, 42)).resize((170, 160), Image.Resampling.NEAREST)
    apple.alpha_composite(wide, (5, 20))
    apple.convert("RGB").save(app / "apple-icon.png", optimize=True)


def main():
    all_frames = frames()
    sheet = Image.new("RGBA", (W * len(all_frames), H), (0, 0, 0, 0))
    for i, im in enumerate(all_frames):
        sheet.paste(im, (i * W, 0))
    path = Path(__file__).resolve().parent.parent / "public" / "digger-sprite.png"
    sheet.save(path, optimize=True)
    save_icons(all_frames[0], path.parent.parent / "app", path.parent)
    print(f"{path}: {len(all_frames)} frames of {W}x{H}")


if __name__ == "__main__":
    main()
