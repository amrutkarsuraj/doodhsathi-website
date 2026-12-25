"""Draws the two Warli scenes, opening and footer, and writes them into index.html.

Run from the project folder:  python3 tools/warli.py
Warli figures are built from triangles, circles and lines in rice white on mud.
Every point is nudged a little so the lines look painted, not ruled.
"""
import math, random, re

random.seed(11)
J = 0.9


def j(v, a=J):
    return round(v + random.uniform(-a, a), 1)


def line(*pts, w=3, a=J, cls=''):
    d = 'M' + 'L'.join(f'{j(x, a)} {j(y, a)}' for x, y in pts)
    return f'<path d="{d}" stroke-width="{w}"{f" class={cls}" if cls else ""}/>'


def poly(*pts, a=J):
    return '<path class="f" d="M' + 'L'.join(f'{j(x, a)} {j(y, a)}' for x, y in pts) + 'z"/>'


def dot(x, y, r):
    return f'<circle class="f" cx="{x}" cy="{y}" r="{r}"/>'


def at(x, y, *parts, s=1, flip=False, cls=''):
    t = f'translate({x} {y})' + (f' scale({-s if flip else s} {s})' if s != 1 or flip else '')
    return f'<g transform="{t}">' + (f'<g class="{cls}">' if cls else '') + ''.join(parts) + ('</g>' if cls else '') + '</g>'


def body(skirt=False):
    w = 17 if skirt else 11
    base = -26 if skirt else -36
    return poly((-15, -82), (15, -82), (0, -56)) + poly((0, -60), (-w, base), (w, base)) + line((0, -84), (0, -90), w=4)


def turban(y=-97):
    return dot(0, y, 7.5) + line((-9, y - 4), (0, y - 9), (9, y - 4), w=5) + dot(-10, y - 5, 3.2)


def bun(y=-97):
    return dot(0, y, 7.5) + dot(-9, y - 3, 4.2)


def legs(top=-36):
    """Two legs that swing from the hip; the CSS moves them."""
    return ''.join(f'<g class="leg {c}" style="transform-origin:0 {top}px">' + line((x, top), (x + 2, top / 2), (x, -1), (x + 7, 0), w=3.4, a=.4) + '</g>'
                   for x, c in ((-3, 'a'), (3, 'b')))


def can(x, y, s=1):
    return at(x, y, poly((-9, 0), (9, 0), (9, -17), (5, -22), (5, -27), (-5, -27), (-5, -22), (-9, -17), a=.4), line((-8, -30), (8, -30), w=3, a=.3), s=s)


def pot(x, y):
    return f'<ellipse class="f" cx="{x}" cy="{y - 8}" rx="11" ry="9"/>' + line((x - 6, y - 18), (x + 6, y - 18), w=3.4, a=.3)


def cow(calf=False, walk=False):
    out = poly((-50, -74), (-50, -36), (4, -54)) + poly((48, -78), (48, -34), (-4, -54))
    out += line((-49, -73), (0, -63), (30, -75), (40, -85), (48, -77), w=4)                # back and hump
    out += poly((46, -78), (47, -56), (72, -80), (66, -90)) + poly((64, -93), (76, -91), (90, -69), (83, -66))
    if not calf:
        out += '<path d="M68 -92C58 -104 60 -114 70 -120M75 -92C80 -104 90 -106 95 -116" stroke-width="3"/>'
        out += poly((-34, -45), (-14, -48), (-22, -33))
    out += line((65, -90), (56, -86), w=4)
    feet = [(-46, 'a'), (-36, 'b'), (36, 'a'), (45, 'b')]
    for x, c in feet:
        leg = line((x, -42), (x + 2, -20), (x, 0), w=4, a=.5)
        out += f'<g class="leg {c}" style="transform-origin:{x}px -42px">{leg}</g>' if walk else leg
    out += '<g class="tail" style="transform-origin:-50px -72px"><path d="M-50 -72C-64 -66 -62 -44 -60 -32" stroke-width="2.6"/><path d="M-60 -34l-5 12M-60 -34l0 14M-60 -34l5 12" stroke-width="2"/></g>'
    return out


def tree(h=170, spread=66, lean=0):
    out = line((-5, 0), (-3 + lean * .4, -h * .4), (lean, -h), w=5) + line((5, 0), (2 + lean * .4, -h * .4), w=4)
    crown = ''
    for i in range(9):
        y = -h * (.36 + i * .072)
        for side in (-1, 1):
            n = 1 - (3 - i) / 9 if i < 3 else 1 - (i - 3) / 5.6
            x0 = lean * (-y / h)
            x1, y1 = x0 + side * spread * n, y - 26 - i * 1.5
            crown += line((x0, y), (x1, y1), w=2.2)
            steps = int(5 + 5 * n)
            for k in range(1, steps + 1):
                t = k / steps
                px, py = x0 + (x1 - x0) * t, y + (y1 - y) * t
                crown += line((px, py), (px + side * 5, py - 8), w=2, a=.8) + line((px, py), (px + side * 8, py + 3), w=2, a=.8)
    return out + f'<g class="crown">{crown}</g>'


def hut():
    out = ''
    for i in range(27):                                                                    # thatch
        t = i / 26
        out += line((-128 + 256 * t, -112), (-66 + 132 * t, -186), w=2.4, a=1.4)
    out += line((-136, -111), (136, -111), w=5) + line((-68, -187), (68, -187), w=5)
    out += line((-112, -110), (-112, 0), w=5) + line((112, -110), (112, 0), w=5)
    for x0 in (-112, 80):                                                                  # woven walls
        for i in range(7):
            y = -104 + i * 15
            out += line((x0, y), (x0 + 32, y + 15), w=1.8) + line((x0 + 32, y), (x0, y + 15), w=1.8)
    out += line((-80, -110), (-80, 0), w=3) + line((80, -110), (80, 0), w=3)
    out += '<rect class="f" x="-70" y="-170" width="140" height="38" rx="3"/><text x="0" y="-143" text-anchor="middle">दूधसाथी</text>'
    return out


def clerk():
    """The operator at the counter, with the computer."""
    out = line((-8, -42), (64, -42), w=5) + line((0, -42), (0, 0), w=4) + line((58, -42), (58, 0), w=4)
    out += '<path class="f" d="M24 -47L30 -74L58 -74L53 -47z"/><path class="screen" d="M30 -51L34 -70L53 -70L49 -51z"/>' + line((12, -45), (28, -45), w=4, a=.2)
    man = poly((-44, -76), (-18, -76), (-31, -50)) + poly((-31, -54), (-42, -28), (-18, -28)) + at(-31, 0, turban(-90)) + line((-31, -78), (-31, -84), w=4)
    man += line((-20, -29), (-4, -26), (-5, 0), (2, 0), w=3.4) + line((-46, -26), (-16, -26), w=4) + line((-42, -26), (-42, 0), w=3) + line((-20, -26), (-22, 0), w=3)
    man += '<g class="type">' + line((-19, -75), (-6, -56), (16, -50), w=3, a=.3) + '</g>'
    return out + man


def milker():
    """Squatting beside the cow, hands to the udder, can below."""
    out = poly((-12, -50), (14, -46), (-2, -26)) + poly((-2, -29), (-14, -10), (6, -8)) + at(3, 34, turban(-97))
    out += line((-12, -10), (14, -24), (10, 0), (17, 0), w=3.4) + line((4, -10), (18, -20), (16, 0), w=3.2)
    out += '<g class="pull">' + line((13, -46), (34, -32), (66, -35), w=3, a=.3) + '</g><g class="pull b">' + line((0, -46), (30, -27), (70, -32), w=3, a=.3) + '</g>'
    return out


def pourer():
    out = body() + turban() + line((-4, -36), (-8, -18), (-9, 0), (-2, 0), w=3.4) + line((4, -36), (9, -18), (8, 0), (15, 0), w=3.4)
    out += line((14, -81), (26, -70), (38, -74), w=3) + line((-14, -81), (6, -64), (36, -62), w=3)
    return out


def cyclist():
    def wheel(x):
        spokes = ''.join(line((0, 0), (23 * math.cos(a), 23 * math.sin(a)), w=1.6, a=.1) for a in [k * math.pi / 5 for k in range(10)])
        return f'<g transform="translate({x} -25)"><circle r="24" stroke-width="3.4"/><g class="wheel">{spokes}</g></g>'
    crank, seat, bar = (0, -26), (-12, -66), (34, -74)
    out = wheel(-42) + wheel(46)
    out += line((-42, -25), crank, seat, (-42, -25), w=3, a=.2) + line(crank, (32, -58), (-9, -58), w=3, a=.2) + line((46, -25), (30, -78), (40, -80), w=3, a=.2) + line((-20, -68), (-4, -68), w=5, a=.2)
    out += line((-66, -52), (-16, -52), w=3, a=.2) + can(-56, -18, 1.15) + can(-32, -18, 1.15) + line((-56, -52), (-56, -44), w=2) + line((-32, -52), (-32, -44), w=2)
    hip, thigh, shin = (-10, -70), 27, 27
    for phase in (0, math.pi):
        frames = []
        for k in range(17):
            a = phase + k / 16 * 2 * math.pi
            fx, fy = crank[0] + 9 * math.cos(a), crank[1] + 9 * math.sin(a)
            dx, dy = fx - hip[0], fy - hip[1]
            d = min(math.hypot(dx, dy), thigh + shin - .1)
            b = math.atan2(dy, dx) - math.acos((thigh ** 2 + d ** 2 - shin ** 2) / (2 * thigh * d))
            frames.append(f'M{hip[0]} {hip[1]}L{hip[0] + thigh * math.cos(b):.1f} {hip[1] + thigh * math.sin(b):.1f}L{fx:.1f} {fy:.1f}l7 0')
        out += f'<path d="{frames[2]}" stroke-width="3.6"><animate attributeName="d" dur="1.5s" repeatCount="indefinite" values="{";".join(frames)}"/></path>'
    out += poly((-14, -112), (15, -108), (-6, -84)) + poly((-6, -88), (-20, -68), (0, -67)) + at(3, -26, turban(-99)) + line((1, -112), (2, -119), w=4)
    out += line((13, -108), (22, -90), (38, -80), w=3.2) + line((-10, -110), (14, -88), (36, -79), w=3)
    return out


def woman(load):
    return legs(-26) + body(True) + bun() + load + line((14, -81), (24, -100), (11, -114), w=3) + line((-14, -81), (-23, -64), (-17, -50), w=3)


def herder():
    return legs() + body() + turban() + line((14, -81), (26, -66), (32, -76), w=3) + line((35, -112), (29, 0), w=3) + line((-14, -81), (-26, -68), (-40, -66), w=3) + '<path d="M-40 -66Q-66 -50 -92 -72" stroke-width="1.8"/>'


def child():
    return at(0, 0, legs(), body(), dot(0, -97, 8.5), line((14, -81), (27, -92), w=3), line((-14, -81), (-25, -66), w=3), s=.62)


def sun():
    rays = ''.join(line((34 * math.cos(a), 34 * math.sin(a)), (50 * math.cos(a), 50 * math.sin(a)), w=3) for a in [k * math.pi / 12 for k in range(24)])
    spiral = 'M' + 'L'.join(f'{(2 + t * 1.02) * math.cos(t * .62):.1f} {(2 + t * 1.02) * math.sin(t * .62):.1f}' for t in range(27))
    return f'<g class="sun-w">{rays}<circle r="31" stroke-width="3"/><path d="{spiral}" stroke-width="2.6"/></g>'


def grass(x0, x1, y):
    return ''.join(line((x, y), (x + random.uniform(-4, 4), y - random.uniform(6, 13)), w=1.8) for x in range(x0, x1, 9) if random.random() < .62)


def bird(x, y, s=1):
    return at(x, y, poly((-9, 0), (0, -6), (3, 0)), poly((3, 0), (12, -5), (10, 2)), line((-9, 0), (-16, -4), w=2), s=s)


def paddy(x):
    out = ''
    for i in range(7):
        gx = x + i * 17
        out += line((gx, 0), (gx + 2, -34), w=2)
        for k in range(4):
            out += line((gx + 1, -14 - k * 6), (gx + 8, -20 - k * 6), w=2, a=.5) + line((gx + 1, -14 - k * 6), (gx - 6, -20 - k * 6), w=2, a=.5)
    return f'<g class="crop">{out}</g>'


UP, LOW = 236, 392
drops = ''.join(f'<circle class="f drip" cx="{x}" cy="-30" r="2" style="animation-delay:{d}s"/>' for x, d in ((-24, 0), (-19, -.45)))

scene = [
    at(1452, 66, sun()), at(300, 60, bird(0, 0), bird(40, -18, .8), bird(66, 8, .9), cls='flock'),
    line(*[(x, UP + 3 * math.sin(x / 90)) for x in range(-400, 2001, 40)], w=3), grass(-380, 640, UP), grass(960, 1990, UP),
    at(-260, UP, tree(150, 58)), at(-90, UP, paddy(0)), at(120, UP, tree(176, 70, 8)), at(250, UP, paddy(0)),
    at(562, UP, cow(), can(-22, 0, .8), drops), at(470, UP, milker()), at(380, UP, cow(True), s=.52),
    at(800, UP, hut()), at(800, UP, clerk()),
    at(946, UP, pourer()), at(996, UP, can(0, -48, .95), line((-15, -2), (15, -2), w=5), line((0, -2), (0, -44), w=4), line((-16, -46), (16, -46), w=4)), can(1032, UP, 1.05), can(1056, UP, 1.05),
    at(1180, UP, tree(172, 72, -8)), at(1372, UP, cow(), flip=True), at(1490, UP, paddy(0)), at(1660, UP, tree(158, 62)), at(1770, UP, paddy(0)),
    line(*[(x, LOW + 2.5 * math.sin(x / 70 + 1)) for x in range(-400, 2001, 40)], w=3), grass(-380, 1990, LOW + 20),
    f'<g class="walk"><g transform="translate(0 {LOW})">'
    + at(0, 0, woman(pot(0, -106)), cls='step') + at(-74, 0, woman(pot(0, -106) + pot(0, -125)), cls='step b') + at(-140, 0, child(), cls='step')
    + at(-250, 0, herder(), cls='step b') + at(-388, 0, cow(walk=True)) + at(-500, 0, cow(True, True), s=.55) + '</g></g>',
    f'<g class="ride"><g transform="translate(0 {LOW})">{cyclist()}</g></g>',
]

# The wall behind the can: people on their way to the centre in the morning.
G = 300
top = [
    at(905, 40, sun(), s=1.25, cls='rising'), at(985, -92, bird(0, 0), bird(46, -20, .8), bird(74, 10, .9), cls='flock'),
    '<g class="back">' + at(1235, G, tree(182, 74, 6), s=1.75) + at(1560, G, tree(170, 66, -6), s=1.25) + at(1480, G, cow(), s=.95, flip=True)
    + at(60, G, paddy(0), s=.8) + at(330, G, paddy(0), s=.8) + at(610, G, paddy(0), s=.8) + at(-190, G, tree(150, 58)) + at(1700, G, paddy(0)) + '</g>',
    grass(-380, 1990, G),
    f'<g class="walk"><g transform="translate(0 {G})">'
    + at(0, 0, woman(pot(0, -106)), cls='step') + at(-78, 0, woman(pot(0, -106)), cls='step b') + at(-146, 0, child(), cls='step')
    + at(-250, 0, herder(), cls='step b') + at(-388, 0, cow(walk=True)) + at(-500, 0, cow(True, True), s=.55) + '</g></g>',
    f'<g class="ride"><g transform="translate(0 {G})">{cyclist()}</g></g>',
]


def svg(parts, box, label):
    return f'<svg class="warli" viewBox="{box}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="{label}">' + ''.join(parts) + '</svg>'


page = open('index.html').read()
for name, art in {
    'warli-top': svg(top, '0 0 1600 300', 'Warli-style painting: women carrying pots, a farmer with his cow and a milkman on a cycle pass under a spiral sun.'),
    'warli': svg(scene, '0 0 1600 420', 'Warli-style painting of a village: a farmer milks a cow, milk is poured at the collection centre, women carry pots and a milkman cycles by with his cans.'),
}.items():
    page, n = re.subn(rf'<!--{name}-->.*?<!--/{name}-->', lambda _: f'<!--{name}-->{art}<!--/{name}-->', page, flags=re.S)
    assert n == 1, name
open('index.html', 'w').write(page)
print(len(page) // 1024, 'KB')
