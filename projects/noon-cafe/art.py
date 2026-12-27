"""Noon Café. Coordinates refer to points in the room, even in close-ups."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "engine"))
from studio import *

ink = "241827"
cream = "fff1cf"
wine = "9c3043"
brass = "ebac5a"
blue = "2455cd"
teal = "176168"
font = sk.Font(sk.Typeface.MakeFromName("Georgia", sk.FontStyle.Bold()), 17)


def label(x, y, text, size, color):
    font.setSize(size)
    canvas.drawString(text, x - font.measureText(text) / 2, y, font, pen(color))


def clock(t):
    with g(480, 96):
        dot(1, 5, 64, "20172a", 0.6)
        for r, c in [(62, ink), (59, brass), (55, "75503c"), (51, cream)]:
            dot(0, 0, r, c)
        for i in range(60):
            with g(0, 0, 1, i * 6):
                line(
                    0,
                    -48,
                    0,
                    -42 if i % 5 == 0 else -46,
                    ink,
                    2 if i % 5 == 0 else 0.65,
                )
        for i in (3, 6, 9, 12):
            label(34 * sin(i * pi / 6), 4 - 34 * cos(i * pi / 6), str(i), 11, ink)
        minute = 4 * E(t, 28.9, 30.2) + E(t, 48.8, 50)
        for angle, length, w, c in [
            (minute * 0.5 - 1 + E(t, 4, 5), 24, 4, ink),
            (minute * 6 - 6 + 6 * E(t, 4.7, 5), 39, 2.6, ink),
            (6 * (int(t) - 5), 43, 1.4, wine),
        ]:
            with g(0, 0, 1, angle):
                line(0, 5, 0, -length, c, w)
        dot(0, 0, 3.8, wine)
        if 29.8 < t < 31:
            rect(-17, 9, 34, 13, ink, 2)
            label(0, 19, "12:04", 9, cream)


def cafe(t):
    rect(-600, -400, 2200, 1100, grad(0, 445, "492735", "b85b42", "693341"))
    rect(-300, 360, 1650, 210, teal)
    for x in range(-240, 1280, 18):
        line(x, 361, x, 450, "0c3744", 1.5)
    for x in (20, 224, 570, 774):
        with g(x, 55):
            rect(-9, -9, 186, 291, ink, 88)
            rect(-6, -6, 180, 285, brass, 86)
            rect(0, 0, 168, 273, grad(0, 269, "57b6c1", "ffdb92", "fff3bd"), 81)
            for i in range(3):
                oval(62 + i * 20, 81 + sin(i * 7) * 4, 24, 7, cream, 0.72)
            for i in range(7):
                h = 40 + 25 * cos(x + i * 9)
                rect(i * 18 + 21, 234 - h, 18, h, "c27658", 1, 0.38)
            for xx in (82,):
                rect(xx, 0, 5, 273, "684142")
            rect(0, 116, 168, 6, "684142")
            rect(-10, 239, 188, 35, "844342", 3)
            rect(-14, 239, 196, 6, brass, 2)
            poly([(21, 63), (48, 22), (91, 21), (8, 165)], "ffffff", 0.17)
            glow(56, 178, 139, "ffdb85", 0.34)
    for i in range(34):
        rect(i * 30 - 20, -5, 30, 31, cream if i % 2 else wine)
        oval(i * 30 - 5, 24, 15, 13, cream if i % 2 else wine)
    rect(413, 171, 134, 51, ink, 19)
    rect(417, 175, 126, 43, teal, 16)
    label(480, 194, "NOON", 18, cream)
    label(480, 209, "C A F É", 11, brass)
    clock(t)
    for x in (195, 765):
        line(x, -10, x, 63, ink, 3)
        glow(x, 90, 110, "ffb942", 0.52)
        dot(x, 83, 11, "ffecac")
        poly([(x - 37, 82), (x - 15, 57), (x + 15, 57), (x + 37, 82)], "123d46")
        line(x - 37, 82, x + 37, 82, brass, 4)
    rect(-450, 444, 1860, 340, grad(444, 539, "e7a56f", "743b45", "2f192c"))
    for x in range(-1800, 2700, 95):
        line(x, 444, 480 + (x - 480) * 2.6, 620, ink, 1, 0.26)
    for y in (460, 485, 525):
        line(-200, y, 1400, y, ink, 2, 0.28)
    for x in (52, 590):
        rect(x, 300, 282, 150, "501e30", 24)
        rect(x + 3, 302, 276, 93, grad(302, 395, "e45245", "922b41"), 21)
        for i in range(7):
            dot(x + 24 + 39 * i, 347, 4, "6a2132")
            line(x + 24 + i * 39, 313, x + 24 + i * 39, 379, ink, 1, 0.13)
        rect(x - 4, 380, 290, 37, wine, 17)
        rect(x, 382, 280, 6, "fa9264", 3)
        rect(x + 2, 420, 275, 6, brass, 2)
    for x in (44, 568):
        poly([(x, 86), (x + 144, 86), (x + 331, 458), (x + 70, 458)], "ffdc89", 0.15)
    for i in range(55):
        dot(
            (i * 47 + t * 3) % 960,
            (i * 83 + 11 * sin(i + t)) % 419,
            1 + i % 3 * 0.35,
            cream,
            0.33,
        )
    # A regular calmly reads through the gravity break.
    with g(60, 249 + 5 * sin(t * 2), 0.78, -5):
        dot(0, 0, 35, ink)
        dot(0, 0, 32, PAPER)
        for x in (-11, 11):
            oval(x, 6, 3, 4, ink)
            line(x - 5, -3, x + 5, -3, ink, 2)
        curve(-38, -16, -10, -58, 32, -20, teal, 12)
        line(-33, -17, 41, -17, ink, 6)
        poly([(-16, 33), (18, 33), (30, 100), (-33, 100)], teal)
        with g(0, 48, 1, 4 * sin(t)):
            poly([(-47, -18), (0, -7), (43, -18), (43, 39), (0, 48), (-47, 39)], cream)
            for i in range(5):
                line(-40, -10 + 8 * i, -5, -3 + 8 * i, ink, 2, 0.42)
                line(4, -3 + 8 * i, 37, -10 + 8 * i, ink, 2, 0.42)
            for x in (-45, 42):
                dot(x, 17, 7, ink)
                dot(x, 17, 5, PAPER)
    # coffee cup and the strap bolted to the counter
    rect(-80, 322, 312, 145, "542d37", 5)
    for i in range(9):
        rect(i * 24, 330, 20, 126, "844237", 3)
    rect(-50, 310, 288, 15, ink, 6)
    rect(-50, 312, 285, 6, brass, 4)
    dot(175, 290, 11, cream, 1, 4)
    rect(123, 272, 48, 38, cream, 8)
    oval(147, 274, 23, 6, "6e3825")
    rect(132, 276, 8, 35, teal, 2)
    dot(136, 304, 2, brass)
    for i in range(6):
        a = E(t, 5 + i * 0.34, 16 + i * 0.55) * (1 - E(t, 49.7, 50.3))
        if a:
            x = 149 + sin(t * 0.9 + i) * 12 * a
            y = 275 - (40 + i * 11) * a
            dot(x, y, 3 + i % 3 * 2, "643226")
            dot(x - 1, y - 2, 1.2, "ffcb8a")


def cake(x, y, angle, t, splat):
    with g(x, y, 1, angle):
        oval(0, 1, 59, 9, ink)
        oval(0, -1, 58, 8, "b2e7df")
        with g(0, -4, 1 + splat * 0.7, 0, 1 - 0.84 * splat):
            rect(-46, -54, 92, 53, "8f3244", 8)
            rect(-44, -51, 88, 49, grad(-50, 0, "fc7792", "da4068"), 5)
            for h in (-34, -14):
                rect(-44, h, 88, 5, "ffddb5", 2)
            for i in range(9):
                rect(-45 + 10 * i, -53, 11, 15 + 6 * sin(i * 3), cream, 5)
            oval(0, -53, 46, 8, cream)
            for i in range(6):
                dx = -38 + i * 15
                dot(dx, -57, 6, "b52343")
                dot(dx - 2, -59, 1.8, "ff9582")
            label(0, -17, "ROSE", 12, cream)
        for i in (-1, 1):
            if i < 0 and splat > 0.5:
                continue
            with g(14 * i, -60 + 45 * splat):
                rect(-3, -23, 6, 24, "ffad46", 2)
                for j in range(3):
                    line(-3, -6 - j * 6, 3, -9 - j * 6, cream, 1.6)
                line(0, -23, 0, -26, ink, 1)
                if t < 56.35:
                    glow(0, -32, 31, "ffb01f", 0.59)
                    with g(0, -27, 1, 5 * sin(14 * t) + 35 * E(t, 55.9, 56.35)):
                        oval(0, -6, 4, 8 + sin(t * 19), "ff912b")
                        oval(0, -4, 2.4, 5, "fffec5")
                else:
                    u = t - 56.35
                    for j in range(8):
                        dot(
                            -u * (15 + j) + 5 * sin(j + t * 4),
                            -25 - u * (18 + j * 5),
                            2 + u * 2,
                            PAPER,
                            0.33 * (1 - E(u, 0.1, 1.6)),
                        )


def actor(x, y, hand, rose, mood, look, bend, drift, other=None):
    side = -1 if rose else 1
    coat = "824a99" if rose else blue
    with g(x, y):
        b = sin(T * 4) * 2
        for k in (-1, 1):
            leg = k * 17 + drift * (k * 23 - side * 32)
            knee = leg * 0.44 + side * drift * 19
            foot = 153 - drift * (27 + 13 * k) + k * b * drift
            line(k * 9, 92, knee, 120, ink, 7)
            line(knee, 120, leg, foot, ink, 7)
            with g(leg, foot, 1, drift * 33 * side):
                oval(side * 4, 0, 13, 6, ink)
                oval(side * 4, -1, 11, 4, PAPER)

        def arm(sign, target):
            root = (sign * 21, 47)
            mid, end = joint(root, (target[0] - x, target[1] - y), sign, 42)
            line(*root, *mid, ink, 7)
            line(*mid, *end, ink, 7)
            line(*root, L(root[0], mid[0], 0.66), L(root[1], mid[1], 0.66), coat, 10)
            dot(*end, 9, ink)
            dot(*end, 6.3, PAPER)

        arm(-side, other or (x - side * (38 + drift * 42), y + 91 - drift * 47))
        poly([(-22, 39), (17, 37), (29, 94), (-28, 94)], ink)
        poly([(-19, 41), (15, 40), (26, 91), (-25, 91)], coat)
        line(0, 48, 0, 90, "ffffff", 1.5, 0.6)
        if rose:
            curve(-22, 44, -1, 67, 22, 44, cream, 5)
            dot(0, 57, 4, brass)
        else:
            poly(
                [(6, 57), (17, 57), (11, 65), (17, 65), (5, 79), (9, 68), (4, 68)], GOLD
            )
            curve(-27, 36, -28, 52, 1, 48, blue, 11)
        arm(side, hand)
        with g(0, b * 0.4, 1, bend):
            if rose:
                dot(-14, -38, 16, ink)
                dot(-14, -38, 14, "c9bbc7")
            dot(0, 0, 43, ink)
            dot(0, 0, 39.5, grad(-40, 40, "ffffed", "ffe7cf"))
            if rose:
                for i in range(5):
                    xx = i * 15 - 30
                    oval(xx, -31 + abs(xx) * 0.46, 10, 11, "c9bbc7")
            else:
                curve(-16, -38, -11, -55, 5, -46, ink, 4)
            blink = max(
                0.09, min(1, abs((T + (0.37 if rose else 0)) % 3.36 - 1.52) * 12)
            )
            for k in (-1, 1):
                ex = k * 14 + look[0]
                ey = 1 + look[1]
                oval(ex, ey, 3.7, (7 if mood == "shock" else 5) * blink, ink)
                if blink > 0.8:
                    dot(ex - 1, ey - 2, 1, "ffffff")
                line(
                    ex - 6 * k,
                    ey - 14 - (5 if mood == "fear" else 0),
                    ex + 6 * k,
                    ey - 15 + (3 if mood == "fear" else 0),
                    ink,
                    2.7,
                )
                oval(k * 25, 12, 7, 3, "fd8d81", 0.5)
                if rose:
                    dot(k * 15, 3, 13, ink, 1, 2.1)
            if rose:
                line(-2, 4, 2, 4, ink, 2)
            if mood == "shock":
                oval(look[0], 21, 4, 6, ink)
            else:
                curve(
                    -8,
                    20,
                    1,
                    33 if mood == "joy" else 10 if mood == "fear" else 21,
                    10,
                    20,
                    ink,
                    3,
                )


def paint(cv, shot, j, frame, fps, data):
    global T, canvas
    canvas = cv
    begin(cv)
    T = t = frame / fps
    p = j / max(1, shot["frames"] - 1)
    track(shot["from"], shot["to"], p)
    if shot["id"] == "late":
        rect(-200, -200, 1300, 960, grad(0, 250, "582b35", "ab5443"))
        clock(t)
        return
    cafe(t)
    # All shots observe the same trajectory and contact points.
    roll = E(t, 5, 14)
    release = E(t, 38.2, 43)
    fall = E(t, 50, 50.69)
    impact = E(t, 50.65, 50.8)
    cx = 377 + 170 * roll + 9 * sin(t) * roll * (1 - release) - 206 * release
    cy = (
        331
        - 158 * E(t, 5, 10)
        + 8 * sin(t * 2) * roll * (1 - release)
        - 45 * release
        + 310 * fall
        - 86 * sin(pi * release)
    )
    kid = E(t, 20, 26.55)
    dash = E(t, 38.5, 43.6)
    home = E(t, 45.6, 49.7)
    hug = E(t, 56.8, 58.4)
    bx = 300 + 154 * kid + 125 * dash + 19 * home + 31 * hug
    by = 294 - 159 * kid + 137 * home + 21 * hug + 4 * sin(t * 2) * kid * (1 - home)
    rx = 732 - 25 * hug
    ry = 301 - 168 * E(t, 30, 35) + 168 * home + sin(t * 2) * 4
    reach = E(t, 23.3, 26.4) * (1 - E(t, 38.3, 39.5))
    lift = 1 - E(t, 5.04, 5.60)
    link = E(t, 39, 43.5)
    tx = L(bx + 36, cx, reach + lift)
    ty = L(by + 91, cy + 7, reach + lift)
    tx = L(tx, bx + 78, link)
    ty = L(ty, by + 43, link)
    gx = L(rx - 39, rx - 73, E(t, 37, 43.4))
    gy = L(ry + 86, by + 43, E(t, 40, 43.3))
    # Both wrists stay on a shared contact while he pulls Rose down.
    clasp = link * (1 - hug)
    xjoin = (bx + rx) * 0.5
    yjoin = (by + ry) * 0.5 + 42
    tx = L(tx, xjoin, clasp)
    ty = L(ty, yjoin, clasp)
    gx = L(gx, xjoin, clasp)
    gy = L(gy, yjoin, clasp)
    tx = L(tx, rx - 28, hug)
    ty = L(ty, ry + 60, hug)
    gx = L(gx, bx + 16, hug)
    gy = L(gy, by + 68, hug)
    # Foreground garnish and atmospheric crumbs
    for i in range(14):
        xx = 390 + sin(i * 3.1 + t * 0.32) * (24 + i * 8)
        yy = 298 - (30 + i * 12) * roll * (1 - fall) + 133 * fall
        if t > 5 and t < 51:
            dot(xx, yy, 1.5 + i % 3, cream if i % 2 else wine, 0.87)
    shadow(cx, 448, 55, 438 - cy)
    if t < 30 or t >= 45:
        for x in (bx, rx):
            shadow(x, 449, 44, 300 - by)
    if 31 < t < 39:
        with g(
            747,
            369 - 54 * E(t, 31, 36),
            E(t, 31, 32) * (1 - E(t, 38, 39)),
            36 * E(t, 31, 37),
        ):
            rect(-38, -7, 76, 15, "eb9e55", 5)
            for x in (-27, 27):
                line(x, 6, x, 62, ink, 6)
    actor(
        rx,
        ry,
        (gx, gy),
        True,
        "joy" if t < 31 or t > 54 else "shock" if t < 47 else "fear",
        (-5, 4 if t > 49 else -1),
        -8 - hug * 9,
        E(t, 31, 34) * (1 - home),
    )
    actor(
        bx,
        by,
        (tx, ty),
        False,
        (
            "joy"
            if t < 5 or 26.5 < t < 30 or 46 < t < 50 or t > 56
            else "shock" if t < 11 or 31 < t < 35 else "fear"
        ),
        (6 if t < 50 or t > 56 else -7, -7 if 5 < t < 25 else 6 if 50 < t < 56 else 0),
        -12 * roll + 22 * kid - 10 * home + 7 * hug,
        kid * (1 - home),
    )
    if t > 39 and t < 43:
        glow(658, 177, 48, brass, 0.26 * link)
    if hug > 0:
        curve(rx - 22, ry + 44, rx - 57, ry + 91, bx + 15, by + 64, ink, 7, hug)
        dot(bx + 15, by + 64, 8, ink, hug)
        dot(bx + 15, by + 64, 5, PAPER, hug)
    cake(cx, cy, 6 * sin(t * 2) * roll * (1 - reach) * (1 - fall), t, impact)
    if impact:
        u = t - 50.65
        for i in range(20):
            x = cx + cos(i * 32) * min(1, u * 2) * (80 + i * 3)
            y = 438 - min(1, u * 4) * (max(0, 1 - u * 1.6) * (i * 5)) + sin(i * 4) * 8
            oval(x, y, 4 + i % 4, 3, cream if i % 3 else "e8345f")
    if t > 57:
        for i in range(80):
            with g(
                397 + i * 71 % 520,
                ((t - 57) * (121 + i % 9 * 14) - i * 19 % 300),
                1,
                240 * t + i * 7,
            ):
                rect(-3, -5, 6, 10, [GOLD, "ef7883", "69dcc5"][i % 3], 1)
    glow(225, 48, 380, "ffb049", 0.12)
    cv.resetMatrix()
    cv.scale(cv.getBaseLayerSize().width() / 960, cv.getBaseLayerSize().height() / 540)
    rect(
        0,
        441,
        960,
        99,
        sk.GradientShader.MakeLinear(
            [(0, 441), (0, 530)], [col(ink, 0), col(ink, 0.89)]
        ),
    )
