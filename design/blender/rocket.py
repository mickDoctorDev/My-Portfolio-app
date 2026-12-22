import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

reset()
CREAM = mat('hull', '#f2ece0', .05, .42, coat=.25)
VIOLET = mat('violet', '#8b4ff5', 0, .32, coat=.6)
DARK = mat('dark', '#20243a', .3, .42)
DECK = mat('deck', '#2c3358', .2, .5)
INK = mat('ink', '#0a0d1c', 0, .5)
STEEL = mat('steel', '#c3cbe0', .85, .32)
BRONZE = mat('bronze', '#a87c55', .95, .3)
GLASS = mat('glass', '#10183c', .2, .08, coat=1)
SCREEN = mat('screen', '#141c40', 0, .5)
WHITE = mat('print', '#f4f5ff', 0, .5, emit=.35)
LILAC = mat('lilac', '#a78bfa', 0, .4, emit=1.2)
RED = mat('beacon', '#ff3b30', 0, .4, emit=5)
root = empty('launch-site')

def solid(name, profile, material, sides=64, parent=None, loc=(0, 0, 0)):
    o = lathe(name, profile, material, sides, parent)
    o.data.set_sharp_from_angle(angle=math.radians(32))
    o.location = loc
    return o

def flat_text(body, size, spacing=1.0, depth=.01):
    """Lettering as loose geometry (x right, y up, z out) so it can be wrapped onto something."""
    return text('lettering', body, size, INK, (0, 0, 0), (0, 0, 0), depth, None, spacing)

def wrap(o, material, parent, fn):
    for v in o.data.vertices: v.co = fn(*v.co)
    o.data.materials.clear(); o.data.materials.append(material)
    o.parent = parent
    return o

# ================= ship (its own group: it flies)
ship = empty('ship', parent=root)
Z0, Z1 = 1.05, 5.15
def radius(z):
    u = (z - Z0) / (Z1 - Z0)
    if u < .34: return 1.0 - .1 * ((.34 - u) / .34) ** 2
    return 1.0 * math.sqrt(max(0, 1 - ((u - .34) / .66) ** 2.25))
def hull(name, a, b, material, grow=0, steps=24):
    solid(name, [(max(0, radius(z) + grow), z) for z in (b - (b - a) * i / steps for i in range(steps + 1))], material, 72, ship)
hull('hull', Z0, 4.3, CREAM, steps=36)
# nose: sampled by angle so the tip stays round
solid('nose', [(radius(z) + .004, z + .004) for z in (4.28 + (Z1 - 4.28) * math.sin(math.pi / 2 * (1 - i / 26)) for i in range(27))], VIOLET, 72, ship)
def ring(z, r, material, name='ring'):
    tube(name, [((radius(z) + .004) * math.cos(t), (radius(z) + .004) * math.sin(t), z) for t in (2 * math.pi * k / 72 for k in range(72))], r, material, 8, True, ship)
def belt(z, h, material, grow=.012):
    a, b = z - h / 2, z + h / 2
    solid('belt', [(radius(b) - .02, b), (radius(b) + grow, b), (radius(a) + grow, a), (radius(a) - .02, a)], material, 72, ship)
ring(4.28, .012, INK); ring(3.62, .014, INK)
belt(3.44, .11, VIOLET); belt(2.06, .1, DARK, .03); belt(1.2, .07, VIOLET)
verts, faces, n = [], [], 40                      # slanted warning stripes
for k in range(n):
    for t0, z in ((0, 3.83), (.5, 3.83), (.95, 3.99), (.45, 3.99)):
        t = 2 * math.pi * (k + t0) / n; r = radius(z) + .008
        verts.append((r * math.cos(t), r * math.sin(t), z))
    faces.append(tuple(range(4 * k, 4 * k + 4)))
add('stripes', verts, faces, INK, False, ship)
solid('stripe-bed', [(radius(z) + .004, z) for z in (4.01, 3.95, 3.88, 3.81)], VIOLET, 72, ship)
solid('skirt', [(.86, 1.08), (.95, 1.06), (.93, .92), (.8, .84), (.3, .84)], DARK, 72, ship)
solid('nozzle', [(.24, .86), (.27, .74), (.36, .55), (.47, .36), (.44, .36), (.33, .55), (.2, .8), (0, .8)], BRONZE, 48, ship)

def on_hull(deg, z0):
    def fn(x, y, d):
        z = z0 + y; r = radius(z0) + .003 + max(0, d) * .6
        t = math.radians(deg) + x / radius(z0)
        r += radius(z) - radius(z0)
        return Vector((r * math.cos(t), r * math.sin(t), z))
    return fn
for i, ch in enumerate('MICK'):
    wrap(flat_text(ch, .42), INK, ship, on_hull(-119, 3.2 - i * .305))
wrap(flat_text('MD-01', .22, 1.08), INK, ship, on_hull(-62, 2.38))
port = empty('porthole', (0, -radius(2.72) + .015, 2.72), (0, 0, 0), ship)
tube('port-ring', [(.27 * math.cos(t), 0, .27 * math.sin(t)) for t in (2 * math.pi * k / 48 for k in range(48))], .062, DARK, 12, True, port)
tube('port-trim', [(.215 * math.cos(t), -.03, .215 * math.sin(t)) for t in (2 * math.pi * k / 48 for k in range(48))], .014, STEEL, 8, True, port)
g = lathe('port-glass', [(.22 * math.sin(math.pi / 2 * i / 10), .06 * math.cos(math.pi / 2 * i / 10)) for i in range(11)], GLASS, 40, port)
g.rotation_euler = (math.pi / 2, 0, 0)
for k in range(8):
    t = 2 * math.pi * (k + .5) / 8
    rbox('port-bolt', (.03, .03, .03), (.27 * math.cos(t), -.06, .27 * math.sin(t)), STEEL, .01, 2, parent=port)
door = [on_hull(-90, 1.62)(x, z, 0) for x, z in rounded([(-.24, -.27), (.24, -.27), (.24, .27), (-.24, .27)], .06, 4)]
tube('door', door, .008, INK, 6, True, ship)
tube('door-pull', [on_hull(-90, 1.62)(x, -.19, .03) for x in (-.08, -.04, 0, .04, .08)], .014, DARK, 8, False, ship)
for r in range(6):                                # heat tiles
    for c in range(3 - (r % 2)):
        rows = [on_hull(-47 + c * 7.4 + (r % 2) * 3.7, 1.92 - r * .1)(x, y, .012) for x, y in ((-.055, -.042), (.055, -.042), (.055, .042), (-.055, .042))]
        add('tile', rows, [(0, 1, 2, 3)], DARK, False, ship)

for ang in (0, 180, 90):                          # three fins, each with a landing leg
    f = empty('fin', (0, 0, 0), (0, 0, math.radians(ang)), ship)
    slab('fin-blade', rounded([(.8, 2.62), (2.02, 1.22), (2.02, .72), (.8, 1.2)], .06, 5), .11, CREAM, .03, parent=f)
    tube('fin-edge', [(.93, 0, 2.62), (1.3, 0, 2.2), (2.03, 0, 1.33), (2.06, 0, 1.2)], .075, VIOLET, 12, False, f)
    slab('fin-strip', [(1.06, 2.32), (1.88, 1.36), (1.8, 1.27), (.98, 2.22)], .13, DARK, 0, parent=f)
    solid('leg', [(0, 1.35), (.09, 1.33), (.13, 1.24), (.13, .5), (.09, .44), (.055, .42), (.055, .1), (.0, .1)], DARK, 24, f, (2.08, 0, 0))
    solid('leg-ring', [(.12, 1.1), (.145, 1.1), (.145, 1.04), (.12, 1.04)], VIOLET, 24, f, (2.08, 0, 0))
    solid('foot', [(0, .1), (.12, .09), (.24, .035), (.24, 0), (0, 0)], DARK, 28, f, (2.08, 0, 0))

# ================= pad
solid('pad', [(.72, -.9), (.72, 0), (2.86, 0), (2.95, -.05), (2.98, -.14), (2.98, -1.15), (0, -1.15)], DARK, 96, root)
solid('pad-deck', [(.76, .008), (2.84, .008), (2.84, 0)], DECK, 96, root)
solid('pad-pit', [(.72, -.88), (0, -.88)], INK, 48, root)
solid('pad-band', [(2.42, .014), (2.76, .014)], VIOLET, 96, root)
def on_pad(r0, deg):
    def fn(x, y, d):
        t = math.radians(deg) + x / r0
        return Vector(((r0 - y) * math.cos(t), (r0 - y) * math.sin(t), .018 + max(0, d) * .2))
    return fn
for deg, body in ((-90, 'MICK LAUNCH COMPLEX'), (-18, 'KEEP CLEAR'), (50, 'PAD 01'), (110, 'MD-01'), (-160, 'KEEP CLEAR')):
    o = flat_text(body, .22, 1.35)
    wrap(o, WHITE, root, on_pad(2.59, deg))
for k in range(44):
    t = 2 * math.pi * k / 44
    rbox('dash', (.13, .026, .006), (1.55 * math.cos(t), 1.55 * math.sin(t), .014), WHITE, 0, rot=(0, 0, t + math.pi / 2), parent=root)
for ang in (0, 90, 180):
    c = (2.08 * math.cos(math.radians(ang)), 2.08 * math.sin(math.radians(ang)))
    tube('foot-mark', [(c[0] + .31 * math.cos(t), c[1] + .31 * math.sin(t), .012) for t in (2 * math.pi * k / 32 for k in range(32))], .012, VIOLET, 6, True, root)

# ================= tower
TX, TY, TB, TT, TWD = 4.1, .75, -.05, 5.9, .46
rbox('tower-block', (1.75, 1.75, 1.15), (TX, TY, TB - .575), DARK, .08, 4, parent=root)
corners = [(TX + sx * TWD, TY + sy * TWD) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
for x, y in corners:
    tube('post', [(x, y, TB), (x, y, TT)], .05, STEEL, 8, parent=root)
    rbox('post-foot', (.2, .2, .06), (x, y, TB + .03), DARK, .01, 1, parent=root)
levels = 7
for i in range(levels):
    a, b = TB + (TT - TB) * i / levels, TB + (TT - TB) * (i + 1) / levels
    for k in range(4):
        p, q = corners[k], corners[(k + 1) % 4]
        tube('brace', [(*p, a), (*q, b)], .02, STEEL, 5, parent=root)
        tube('brace', [(*q, a), (*p, b)], .02, STEEL, 5, parent=root)
        tube('beam', [(*p, b), (*q, b)], .026, STEEL, 6, parent=root)
for z in (1.65, 3.35, 5.05):
    e = TWD + .24
    rbox('deck', (2 * e, 2 * e, .06), (TX, TY, z), DARK, .012, 2, parent=root)
    sq = [(TX - e, TY - e), (TX + e, TY - e), (TX + e, TY + e), (TX - e, TY + e)]
    for h in (.16, .32):
        tube('rail', [(x, y, z + h) for x, y in sq], .014, STEEL, 5, True, root)
    for k in range(4):
        for s in (0, .5):
            x, y = (sq[k][i] + (sq[(k + 1) % 4][i] - sq[k][i]) * s for i in (0, 1))
            tube('rail-post', [(x, y, z), (x, y, z + .32)], .014, STEEL, 5, parent=root)
rbox('tower-cap', (1.2, 1.2, .1), (TX, TY, TT + .04), DARK, .02, 2, parent=root)
tube('mast', [(TX, TY, TT), (TX, TY, TT + .62)], .035, STEEL, 8, parent=root)
solid('beacon', [(0, .24), (.07, .22), (.1, .15), (.1, 0), (0, 0)], RED, 24, root, (TX, TY, TT + .62))

arm = empty('arm', (TX - TWD, TY - .1, 3.0), (0, 0, 0), root)      # swings on the tower side
reach = Vector((radius(3) * .94 - (TX - TWD), -(TY - .1) * .55, 0)); side = Vector((-reach.y, reach.x, 0)).normalized() * .13
def rail(s, h, t): return tuple(reach * t + side * s + Vector((0, 0, h * .15)))
for s in (-1, 1):
    for h in (-1, 1):
        tube('arm-rail', [rail(s, h, 0), rail(s, h, 1)], .024, DARK, 6, parent=arm)
    zig = [rail(s, 1 if i % 2 else -1, i / 11) for i in range(12)]
    tube('arm-web', zig, .015, DARK, 5, parent=arm)
top = [rail(1 if i % 2 else -1, 1, i / 11) for i in range(12)]
tube('arm-web', top, .015, DARK, 5, parent=arm)
o = rbox('arm-grip', (.14, .44, .46), tuple(reach * .99), DARK, .04, 3, parent=arm); o.rotation_euler.z = math.atan2(reach.y, reach.x)
for dy, m, sag in ((0, VIOLET, .42), (.07, INK, .34)):
    tube('hose', [tuple(reach * t + Vector((0, dy, -.17 - sag * 4 * t * (1 - t)))) for t in (i / 18 for i in range(19))], .032, m, 8, parent=arm)
tube('tower-hose', [(TX - TWD - .04, TY - .32, z) for z in (2.85, 1.5, TB)], .035, VIOLET, 8, parent=root)

# ================= flag
FX, FY = -3.35, .95
solid('flag-base', [(0, -.35), (.3, -.36), (.38, -.45), (.4, -.5), (.62, -.52), (.7, -.6), (.7, -1.15), (0, -1.15)], DARK, 48, root, (FX, FY, .0))
tube('pole', [(FX, FY, -.4), (FX, FY, 3.75)], .04, STEEL, 10, parent=root)
solid('finial', [(.1 * math.sin(math.pi * i / 12), .1 * math.cos(math.pi * i / 12)) for i in range(13)], DARK, 20, root, (FX, FY, 3.82))
flag = empty('flag', (FX + .05, FY, 2.4), (0, 0, math.radians(-8)), root)
FW, FHT = 1.65, 1.15
def cloth(x, z, off=0): return Vector((x, .1 * math.sin(x * 3.6 + z * .8) * min(1, x * 1.6) - off, z))
for a, b, m in ((0, .17, VIOLET), (.17, .21, INK), (.21, FHT, CREAM)):
    nx, nz = 28, max(1, round((b - a) * 8))
    verts = [cloth(FW * i / nx, a + (b - a) * j / nz, side) for side in (0, -.02) for j in range(nz + 1) for i in range(nx + 1)]
    layer = (nx + 1) * (nz + 1)
    faces = [(l + j * (nx + 1) + i, l + j * (nx + 1) + i + 1, l + (j + 1) * (nx + 1) + i + 1, l + (j + 1) * (nx + 1) + i) for l in (0, layer) for j in range(nz) for i in range(nx)]
    o = add('cloth', verts, faces, m, True, flag)
def mark(points, w, m): tube('emblem', [tuple(cloth(x, z, .012)) for x, z in points], w, m, 6, True, flag)
C = (.84, .69)
mark([(C[0] + .33 * math.cos(t), C[1] + .33 * math.sin(t)) for t in (2 * math.pi * k / 44 for k in range(44))], .026, VIOLET)
mark([(C[0] + .25 * math.cos(t) * .92 - .07 * math.sin(t) * .4, C[1] + .25 * math.cos(t) * .42 + .07 * math.sin(t)) for t in (2 * math.pi * k / 40 for k in range(40))], .014, INK)
disc = [cloth(*C, .014)] + [cloth(C[0] + .115 * math.cos(t), C[1] + .115 * math.sin(t), .014) for t in (2 * math.pi * k / 28 for k in range(28))]
add('emblem', disc, [(0, 1 + k, 1 + (k + 1) % 28) for k in range(28)], VIOLET, True, flag)

# ================= mission control
desk = empty('console', (-2.75, -2.75, -.25), (0, 0, math.radians(-9)), root)
rbox('desk', (2.5, 1.35, .9), (.2, 0, -.45), DARK, .09, 4, parent=desk)
rbox('monitor-foot', (1.65, .5, .16), (-.18, .12, .08), DARK, .06, 4, parent=desk)
mon = empty('monitor', (-.18, .16, .16), (math.radians(-10), 0, 0), desk)
MWD, MH = 1.7, 1.18
rbox('monitor-case', (MWD, .16, MH), (0, 0, MH / 2), DARK, .04, 3, parent=mon)
rbox('monitor-screen', (MWD - .2, .02, MH - .2), (0, -.08, MH / 2), SCREEN, .01, 2, parent=mon)
for x in (-1, 1):
    for z in (0, 1):
        rbox('monitor-bumper', (.25, .24, .25), (x * MWD / 2 * .97, 0, z * MH), VIOLET, .07, 5, parent=mon)
sy = -.093
text('ui', 'MISSION CONTROL', .115, WHITE, (-.21, sy, 1.0), parent=mon, depth=.002, spacing=1.15)
text('ui', 'MD-01', .1, LILAC, (.5, sy, 1.0), parent=mon, depth=.002, spacing=1.15)
text('ui', 'T-03', .42, WHITE, (.37, sy, .68), parent=mon, depth=.002, spacing=1.02)
text('ui', 'GO FOR LAUNCH', .1, LILAC, (.37, sy, .43), parent=mon, depth=.002, spacing=1.12)
for i in range(5):
    rbox('grid', (.72, .002, .004), (-.33, sy, .3 + i * .14), STEEL, 0, parent=mon)
    rbox('grid', (.004, .002, .56), (-.69 + i * .18, sy, .58), STEEL, 0, parent=mon)
tube('curve', [(-.69 + .72 * t, sy - .004, .31 + .46 * (1 - math.exp(-4 * t)) * (1 - .12 * math.sin(t * 9))) for t in (i / 26 for i in range(27))], .011, LILAC, 6, parent=mon)
for i, v in enumerate((.9, .6, .75)):
    rbox('gauge', (.34 * v, .003, .028), (.2 + .17 * v, sy, .32 - i * .055), LILAC if i == 0 else WHITE, 0, parent=mon)
rbox('button-box', (.52, .56, .22), (1.04, -.2, .1), DARK, .05, 4, parent=desk)
solid('button-ring', [(0, .02), (.19, .02), (.21, 0), (.21, -.03), (0, -.03)], STEEL, 32, desk, (1.04, -.22, .23))
solid('button', [(0, .13), (.1, .12), (.14, .085), (.15, .04), (.15, 0), (0, 0)], VIOLET, 32, desk, (1.04, -.22, .24))
lidb = slab('button-guard', rounded([(-.2, 0), (.2, 0), (.2, .36), (-.2, .36)], .06, 5), .035, VIOLET, .01, (1.04, .04, .22), (math.radians(-22), 0, 0), desk)

a = args()
print('TRIS', tris())
if a and a[0].endswith('.glb'):
    export(a[0], root, ship, arm, flag)
elif a:
    draft = 'draft' in a
    area((-6, -8, 9), (0, 0, 2.5), 5, 1900, '#ffffff')
    area((8, -5, 4), (1, 0, 2), 4, 800, '#c9a8ff')
    area((-2, 8, 7), (0, 0, 3), 5, 1200, '#a9c8ff')
    shoot(a[0], (-.6, -17, 6.2), (.45, 0, 2.35), 60, (700, 700) if draft else (1300, 1300), 24 if draft else 72)
