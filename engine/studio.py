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
