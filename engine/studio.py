"""Frame-based drawing helpers. Coordinates use a 960 by 540 stage."""

import skia as sk
from math import sin, cos, pi, exp, sqrt, atan2
from functools import lru_cache
from contextlib import contextmanager

INK = "10162f"
PAPER = "fff8ed"
GOLD = "ffd353"
ICE = "a2e4fc"
MID = "24365c"
RED = "eb7654"
tau = 2 * pi


def sat(n):
    return min(1, max(0, n))


def E(x, a=0, b=1):
    u = sat((x - a) / (b - a))
    return u * u * (3 - 2 * u)


def L(a, b, p):
    return a + (b - a) * p


def col(s, a=1):
    return int(s, 16) | (round(255 * sat(a)) << 24)


def pen(q, w=0, a=1):
    P = sk.Paint(AntiAlias=True)
    if isinstance(q, str):
        P.setColor(col(q, a))
    else:
        P.setShader(q)
        P.setAlphaf(sat(a))
    if w:
        P.setStyle(sk.Paint.kStroke_Style)
        P.setStrokeWidth(w)
        P.setStrokeCap(sk.Paint.kRound_Cap)
        P.setStrokeJoin(sk.Paint.kRound_Join)
    return P


def grad(y, h, *colors):
    return sk.GradientShader.MakeLinear([(0, y), (0, h)], [col(s) for s in colors])


def rect(x, y, w, h, q, r=0, a=1, edge=0):
    C.drawRoundRect(sk.Rect.MakeXYWH(x, y, w, h), r, r, pen(q, edge, a))


def dot(x, y, r, q, a=1, w=0):
    if r > 0 and a > 0:
        C.drawCircle(x, y, r, pen(q, w, a))


def oval(x, y, w, h, q, a=1, edge=0):
    C.drawOval(sk.Rect.MakeXYWH(x - w, y - h, w * 2, h * 2), pen(q, edge, a))


def line(x, y, X, Y, q, w=2, a=1):
    C.drawLine(x, y, X, Y, pen(q, w, a))


def curve(x, y, m, n, X, Y, q, w=2, a=1):
    C.drawPath(sk.Path().moveTo(x, y).quadTo(m, n, X, Y), pen(q, w, a))


def poly(v, q, a=1, w=0):
    P = sk.Path().moveTo(*v[0])
    for z in v[1:]:
        P.lineTo(*z)
    P.close()
    C.drawPath(P, pen(q, w, a))


def glow(x, y, r, q=GOLD, a=0.5):
    if a <= 0.001 or r <= 0:
        return
    sh = sk.GradientShader.MakeRadial(
        (x, y), r, [col(q, a), col(q, a * 0.32), col(q, 0)], [0, 0.4, 1]
    )
    dot(x, y, r, sh)


@contextmanager
def g(x=0, y=0, s=1, rot=0, sy=None):
    C.save()
    C.translate(x, y)
    C.rotate(rot)
    C.scale(s, s if sy is None else sy)
    try:
        yield
    finally:
        C.restore()


def zoom(x, y, z, tilt=0):
    C.translate(480, 270)
    C.rotate(tilt)
    C.scale(z, z)
    C.translate(-x, -y)


def glint(x, y, r, q=PAPER, a=1):
    poly(
        [
            (x, y - r),
            (x + r * 0.15, y - r * 0.18),
            (x + r * 0.72, y),
            (x + r * 0.12, y + r * 0.16),
            (x, y + r),
            (x - r * 0.12, y + r * 0.15),
            (x - r * 0.72, y),
            (x - r * 0.15, y - r * 0.18),
        ],
        q,
        a,
    )


def ray(x, y, X, Y, r=32, hue="ffc14c"):
    n = atan2(Y - y, X - x)
    b, d = -sin(n) * r, cos(n) * r
    poly([(x, y), (X + b, Y + d), (X - b, Y - d)], hue, 0.12)
    glow(X, Y, r * 1.9, hue, 0.43)


def begin(canvas):
    global C
    C = canvas
    C.scale(2, 2)


def track(start, end, progress):
    zoom(*(L(a, b, E(progress)) for a, b in zip(start, end)))


def shadow(x, y, r, height):
    oval(x, y, r + height * 0.06, r * 0.16, "130e22", 0.36 / (1 + height * 0.016))


def joint(root, target, bend=1, length=39):
    # Two equal segments. Move the actor closer if the reported endpoint is short.
    x, y = root
    dx, dy = target[0] - x, target[1] - y
    d = max(0.001, sqrt(dx * dx + dy * dy))
    half = min(length, d / 2)
    h = sqrt(max(0, length * length - half * half)) * bend
    return (
        (x + (half * dx - h * dy) / d, y + (half * dy + h * dx) / d),
        (x + dx * 2 * half / d, y + dy * 2 * half / d),
    )


def limb(v, q, w):
    for A, B in zip(v, v[1:]):
        line(*A, *B, q, w)


def hand(x, y, r=12):
    dot(x, y, r + 2.5, INK)
    dot(x, y, r, PAPER)


def lamp(x, y, k=1, angle=0, on=1):
    with g(x, y, k, angle):
        if on:
            ray(23, 0, 176, 0, 43)
        rect(-28, -9, 52, 18, INK, 5)
        rect(-24, -6, 39, 12, "526585", 3)
        poly([(11, -8), (27, -17), (27, 17), (11, 8)], INK)
        rect(22, -14, 6, 28, GOLD if on else "698695", 3)
        glow(32, 0, 60, "ffda70", 0.66 * on)
        dot(-2, -9, 4, RED)


def performer(
    x,
    y,
    seconds,
    scale=1,
    mode="happy",
    gaze=1,
    turn=0,
    arms="idle",
    walk=0,
    run=False,
    gran=False,
    light=0,
    lean=0,
    blink=0,
    coat=("448aff", "1642b5"),
    badge=None,
    torch_on=1,
    light_color="ffd06e",
    airborne=False,
):
    """Borrowed Light actor. Optional badge is a callable drawing at the torso centre."""
    T = seconds
    s = scale
    # Feet at y, head center y-180. Local space keeps joints attached under camera motion.
    with g(x, y, s):
        if not airborne:
            oval(0, 1, 48, 6, INK, 0.48)
        dy = -abs(sin(walk)) * (11 if run else 5) + 2 * sin(T * 2.7)
        for i in [-1, 1]:
            step = sin(walk) * i * (42 if run else 22)
            ex = i * 12 + step
            ey = -6 - (max(0, i * cos(walk)) * (24 if run else 11) if walk else 0)
            limb(
                [
                    (i * 9, -76 + dy),
                    (i * 13 + step * 0.56 + (13 if run else 0), -42 + dy),
                    (ex, ey),
                ],
                INK,
                9,
            )
            rect(ex - 10, ey - 7, 27, 14, INK, 7)
            rect(ex - 7, ey - 4, 21, 7, "f0e8dc", 4)
        with g(0, dy, 1, lean):
            left = (-41, -70)
            right = (43, -72)
            if arms == "hold":
                left = (36, -92)
                right = (76, -102)
            if arms == "torch":
                right = (65, -127)
            if arms == "throw":
                left = (-19, -189)
                right = (64, -211)
            if arms == "pull":
                left = (66, -108)
                right = (88, -127)
            if arms == "wave":
                right = (68 + sin(T * 8) * 9, -188)
            if arms == "run":
                left = (-39 + sin(walk) * 40, -106)
                right = (30 - sin(walk) * 42, -100)
            if isinstance(arms, tuple):
                left, right = arms
            limb(
                [
                    (20, -133),
                    (40 + (right[0] - 40) * 0.37, -100 + (right[1] + 72) * 0.5),
                    right,
                ],
                INK,
                9,
            )
            hand(*right)
            outer = [(-25, -148), (-36, -64), (34, -64), (24, -148)]
            poly(outer, INK, 1, 9)
            poly(
                outer,
                grad(
                    -154,
                    -58,
                    "ff9980" if gran else coat[0],
                    "bc454e" if gran else coat[1],
                ),
            )
            poly(
                [(-24, -135), (-4, -114), (29, -138), (28, -147), (-25, -149)],
                "803c54" if gran else coat[1],
            )
            line(-4, -118, -5, -100, PAPER, 2.5)
            line(6, -119, 10, -104, PAPER, 2.5)
            if not gran:
                if badge is not None:
                    with g(0, -85):
                        badge()
                else:
                    poly(
                        [(8, -95), (-5, -83), (1, -83), (-3, -73), (12, -87), (5, -87)],
                        GOLD,
                    )
                curve(-29, -136, -52, -127, -32, -108, INK, 9)
                curve(-29, -136, -52, -127, -32, -108, coat[0], 4)
            with g(0, -182, 1, turn):
                if gran:
                    dot(-34, -42, 22, INK)
                    dot(-34, -42, 18, "abb5cc")
                dot(0, 0, 53, INK)
                dot(0, 0, 48, grad(-40, 52, "fffffc", "fff7e8", "d0d7ef"))
                if light > 0:
                    glow(29, 17, 56, light_color, 0.65 * light)
                if gran:
                    curve(-40, -20, -23, -8, -8, -42, "9ca3bb", 7)
                else:
                    poly(
                        [
                            (-30, -42),
                            (-39, -60),
                            (-13, -49),
                            (-15, -65),
                            (12, -52),
                            (17, -48),
                            (0, -40),
                        ],
                        INK,
                    )
                with g(gaze * 10, 0):
                    for i in (-1, 1):
                        u = i * 18
                        yy = -5 if mode == "up" else 4 if mode == "sad" else 0
                        if gran:
                            dot(u, 0, 14, "533854", 1, 3)
                        if (
                            blink
                            or (T % 3.47 < 0.105 and mode != "shock")
                            or mode in ["laugh", "strain"]
                        ):
                            curve(u - 6, yy, u, yy - 6, u + 6, yy, INK, 3)
                        else:
                            oval(
                                u + gaze * 2.5,
                                yy,
                                4.6,
                                8 if mode == "shock" else 6.2,
                                INK,
                            )
                            dot(u + gaze * 2.5 + 1, yy - 2, 1.3, PAPER)
                        h = -18 + (-6 if mode in ["shock", "up"] else 0)
                        slope = (
                            -6
                            if mode in ["sad", "worry"]
                            else 5 if mode in ["strain", "run"] else -2
                        )
                        line(u - i * 8, h + slope, u + i * 7, h - slope * 0.6, INK, 3.8)
                        oval(u * 1.5, 13, 7, 3.4, "ed9481", 0.53)
                    if gran:
                        line(-4, -1, 4, -1, "533854", 3)
                    if mode in ["up", "shock"]:
                        oval(0, 18, 5, 6, INK)
                    else:
                        curve(
                            -9,
                            18,
                            0,
                            (
                                32
                                if mode in ["happy", "laugh"]
                                else 9 if mode in ["worry", "sad"] else 17
                            ),
                            9,
                            18,
                            INK,
                            3.4,
                        )
            if arms == "torch":
                lamp(*right, 0.92, on=torch_on)
            limb(
                [
                    (-23, -128),
                    ((-52 if left[0] < 0 else -19), -103 + (left[1] + 70) * 0.38),
                    left,
                ],
                INK,
                9,
            )
            hand(*left)
