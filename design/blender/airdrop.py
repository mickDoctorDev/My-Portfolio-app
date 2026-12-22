import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

reset()
random.seed(9)
NAVY = mat('space', '#1b1f5c', .25, .34, coat=.5)
NAVY2 = mat('space-lid', '#2a2e7d', .25, .32, coat=.5)
SILVER = mat('silver', '#c9cfdf', .95, .26)
VIOLET = mat('violet', '#8b4ff5', 0, .3, coat=.6)
CREAM = mat('cream', '#f2eee5', 0, .45)
INK = mat('ink', '#0a0f26', 0, .5)
GLOW = mat('star', '#fff3d6', 0, .4, emit=1.6)
ICE = mat('ice', '#8fc7ff', 0, .35, emit=.5)

W, D, H = 3.3, 2.05, 1.5          # crate
root = empty('airdrop')

# ---------- crate
crate = empty('crate', parent=root)
rbox('body', (W, D, H - .36), (0, 0, (H - .36) / 2), NAVY, .09, 4, parent=crate)
rbox('seam', (W - .1, D - .1, .1), (0, 0, H - .345), INK, 0, parent=crate)
rbox('lid', (W + .05, D + .05, .33), (0, 0, H - .165), NAVY2, .09, 4, parent=crate)
for z in (.13, H - .36 - .07):
    rbox('band', (W + .05, D + .05, .07), (0, 0, z), SILVER, .02, 2, parent=crate)
for x in (-1, 1):
    for y in (-1, 1):
        for z in (.12, H - .1):
            rbox('bumper', (.44, .44, .44), (x * (W / 2 - .09), y * (D / 2 - .09), z), VIOLET, .15, 6, parent=crate)
        rbox('pad', (.2, .2, .52), (x * (W / 2 - .02), y * (D / 2 - .02), .62), VIOLET, .09, 5, parent=crate)
F = -D / 2                         # front face
for x in (-.88, .88):
    rbox('latch', (.2, .07, .4), (x, F - .035, H - .37), SILVER, .025, 3, parent=crate)
    rbox('latch-tab', (.13, .05, .15), (x, F - .08, H - .47), VIOLET, .02, 3, parent=crate)
rbox('plate', (1.75, .04, .6), (0, F - .015, .67), CREAM, .02, 3, parent=crate)
for x in (-.81, .81):
    for z in (.44, .90):
        rbox('rivet', (.045, .03, .045), (x, F - .04, z), SILVER, .012, 2, parent=crate)
text('title', 'WELCOME TO', .2, INK, (0, F - .037, .815), parent=crate, spacing=1.12)
text('title', 'MY UNIVERSE', .345, INK, (0, F - .037, .575), parent=crate, spacing=1.04)
for x in (-1, 1):                  # side handles
    pts = [(x * (W / 2 + .02 + .16 * math.sin(math.pi * i / 14)), -.36 + .72 * i / 14, .66) for i in range(15)]
    tube('handle', pts, .035, SILVER, 10, parent=crate)
    for y in (-.36, .36):
        rbox('handle-base', (.06, .15, .2), (x * (W / 2 + .02), y, .66), SILVER, .025, 3, parent=crate)

# sparse stars, kept off the plate and hardware
def clear_front(x, z):
    return not (abs(x) < 1.0 and .28 < z < 1.02) and abs(abs(x) - .88) > .2
spots = []
while len(spots) < 13:
    x, z = random.uniform(-1.3, 1.3), random.uniform(.24, 1.02)
    if clear_front(x, z) and all(math.hypot(x - a, z - b) > .2 for a, b in spots):
        spots.append((x, z))
for x, z in spots:
    star('spark', random.choice((.03, .04, .065)), GLOW, (x, F - .002, z), parent=crate)
for s in (-1, 1):
    placed = []
    while len(placed) < 9:
        y, z = random.uniform(-.68, .68), random.uniform(.24, 1.02)
        if not (abs(y) < .5 and .5 < z < .82) and all(math.hypot(y - a, z - b) > .2 for a, b in placed):
            placed.append((y, z))
            star('spark', random.choice((.03, .04, .065)), GLOW, (s * (W / 2 + .002), y, z), (0, 0, s * math.pi / 2), depth=.005, parent=crate)

# ---------- parachute: quilted canopy, violet underside
canopy = empty('canopy', (0, 0, 3.86), (math.radians(-13), math.radians(-5), 0), root)
GORES, ROWS, R, FLAT = 12, 4, 2.42, .76
LOW = math.radians(97)
def surface(phi, t, radius, puff):
    quilt = abs(math.sin(GORES * t / 2)) ** .55 * (.45 + .55 * abs(math.sin(ROWS * math.pi * phi / LOW)) ** .55)
    r = radius * (1 + puff * quilt * min(1, phi * 2.2))
    return (r * math.sin(phi) * math.cos(t), r * math.sin(phi) * math.sin(t), r * math.cos(phi) * FLAT)
def shell(name, material, radius, puff, sides=GORES * 8, rows=32):
    verts = [surface(.012 + (LOW - .012) * j / rows, 2 * math.pi * k / sides, radius, puff) for j in range(rows + 1) for k in range(sides)]
    faces = [(j * sides + k, j * sides + (k + 1) % sides, (j + 1) * sides + (k + 1) % sides, (j + 1) * sides + k) for j in range(rows) for k in range(sides)]
    faces.append(tuple(range(sides)))
    return add(name, verts, faces, material, True, canopy)
CLOTH = mat('cloth', '#f1effa', 0, .62)
LINING = mat('lining', '#7a2ff0', 0, .6)
shell('canopy-outer', CLOTH, R, .085)
shell('canopy-inner', LINING, R * .965, .05)
rim_z = R * math.cos(math.radians(97)) * FLAT
rim_r = R * math.sin(math.radians(97))
rim = [((rim_r + .02 + .05 * abs(math.sin(GORES * t / 2)) ** .6) * math.cos(t), (rim_r + .02 + .05 * abs(math.sin(GORES * t / 2)) ** .6) * math.sin(t), rim_z)
       for t in (2 * math.pi * k / 96 for k in range(96))]
tube('rim', rim, .12, CLOTH, 12, True, canopy)
# violet stars printed on the cloth: each follows the quilted surface
for phi, th, size in ((52, -75, .26), (68, -105, .15), (74, -45, .17), (30, -105, .13), (60, -15, .14), (78, -135, .13), (58, 165, .2), (66, 75, .22)):
    p0, t0, rings = math.radians(phi), math.radians(th), 5
    verts, faces = [surface(p0, t0, R * 1.004, .085)], []
    for q in range(1, rings + 1):
        for i in range(8):
            a, d = math.pi / 2 + i * math.pi / 4, size / R * (.3 if i % 2 else 1) * q / rings
            verts.append(surface(p0 - d * math.sin(a), t0 + d * math.cos(a) / math.sin(p0), R * 1.004, .085))
    faces += [(0, 1 + i, 1 + (i + 1) % 8) for i in range(8)]
    faces += [(1 + (q - 1) * 8 + i, 1 + q * 8 + i, 1 + q * 8 + (i + 1) % 8, 1 + (q - 1) * 8 + (i + 1) % 8) for q in range(1, rings) for i in range(8)]
    add('cloth-star', verts, faces, VIOLET, True, canopy)

bpy.context.view_layer.update()
for corner in (-142, -38, 38, 142):    # three cords per lid corner, leaving the front open
    for spread in (-17, 0, 17):
        t = math.radians(corner + spread)
        top = canopy.matrix_world @ Vector((rim_r * math.cos(t), rim_r * math.sin(t), rim_z - .06))
        end = Vector((math.copysign(W / 2 - .12, math.cos(t)), math.copysign(D / 2 - .12, math.sin(t)), H + .13))
        tube('cord', [top, end], .014, CREAM, 6, parent=root)
for x in (-1, 1):
    for y in (-1, 1):
        ring = [(x * (W / 2 - .12) + .06 * math.cos(a), y * (D / 2 - .12), H + .13 + .06 * math.sin(a)) for a in (2 * math.pi * i / 20 for i in range(20))]
        tube('ring', ring, .016, SILVER, 8, True, root)

# ---------- MacBook, the largest of the three
mac = empty('macbook', (-.03, .02, H), (0, 0, 0), root)
ALU = mat('aluminium', '#b9bdca', .95, .3)
SCREEN = mat('screen', '#0b1130', 0, .55)
KEY = mat('key', '#171a26', 0, .5)
MW, MD = 1.6, 1.08
rbox('mac-base', (MW, MD, .055), (0, 0, .035), ALU, .022, 3, parent=mac)
rbox('mac-well', (MW * .84, MD * .42, .006), (0, .13, .062), KEY, .002, 1, parent=mac)
for r in range(5):
    for c in range(13):
        rbox('mac-key', (.086, .074, .012), (-.6 + c * .1, .3 - r * .086, .068), INK, 0, parent=mac)
rbox('mac-pad', (.56, .34, .005), (0, -.31, .0625), mat('trackpad', '#a4a9b8', .8, .35), .002, 1, parent=mac)
lid = empty('mac-lid', (0, MD / 2 - .02, .06), (math.radians(-16), 0, 0), mac)
LH = 1.06
rbox('mac-shell', (MW, .04, LH), (0, .012, LH / 2), ALU, .018, 3, parent=lid)
rbox('mac-screen', (MW - .06, .008, LH - .07), (0, -.012, LH / 2 + .005), SCREEN, .004, 1, parent=lid)
code = [(0, [(.34, 'violet'), (.22, 'ice')]), (1, [(.2, 'ice'), (.42, 'cream')]), (1, [(.3, 'violet'), (.16, 'cream'), (.24, 'ice')]),
        (2, [(.5, 'cream')]), (2, [(.18, 'ice'), (.34, 'violet')]), (1, [(.26, 'cream')]), (0, [(.12, 'violet')])]
glow = {'violet': mat('code-violet', '#a78bfa', 0, .4, emit=1.4), 'ice': mat('code-ice', '#8fc7ff', 0, .4, emit=1.4), 'cream': mat('code-cream', '#f2eee5', 0, .4, emit=1.0)}
for i, (indent, words) in enumerate(code):
    x = -.62 + indent * .11
    for w, c in words:
        rbox('code', (w, .004, .045), (x + w / 2, -.018, LH - .2 - i * .105), glow[c], 0, parent=lid)
        x += w + .05

# ---------- iPad on a slim stand
pad = empty('ipad', (1.2, -.3, H + .02), (math.radians(-14), 0, math.radians(-12)), root)
rbox('ipad-body', (.62, .035, .86), (0, 0, .43), ALU, .016, 3, parent=pad)
rbox('ipad-glass', (.59, .008, .83), (0, -.016, .43), SCREEN, .004, 1, parent=pad)
lathe('ipad-planet', [(.15 * math.sin(math.pi * i / 14), .15 * math.cos(math.pi * i / 14)) for i in range(15)], VIOLET, 28, pad)
planet = bpy.data.objects['ipad-planet']; planet.location = (0, -.02, .47); planet.scale = (1, .12, 1)
ringpts = [(.245 * math.cos(a), -.045, .47 + .07 * math.sin(a) + .09 * math.cos(a)) for a in (2 * math.pi * i / 36 for i in range(36))]
tube('ipad-ring', ringpts, .011, glow['cream'], 6, True, pad)
for x, z, s in ((-.18, .72, .035), (.17, .75, .025), (-.2, .2, .025), (.16, .16, .035)):
    star('ipad-star', s, GLOW, (x, -.02, z), parent=pad)
stand = rbox('ipad-stand', (.3, .02, .55), (0, .14, .28), ALU, .008, 2, (math.radians(30), 0, 0), pad)

# ---------- white engineer's hard hat
hat = empty('hardhat', (-1.17, -.22, H + .02), (0, 0, math.radians(22)), root)
HATM = mat('hat', '#f7f6f2', 0, .22, coat=.8)
A, B, C = .37, .45, .37
def smooth(e0, e1, v):
    v = max(0, min(1, (v - e0) / (e1 - e0))); return v * v * (3 - 2 * v)
verts, faces, S, N = [], [], 96, 30
for j in range(N + 1):
    rho = .004 + (1 - .004) * math.sin(math.pi / 2 * j / N)
    for k in range(S):
        t = 2 * math.pi * k / S
        x, y = A * rho * math.cos(t), B * rho * math.sin(t)
        rib = 1 - smooth(.05, .075, abs(x)) + .6 * (1 - smooth(.015, .035, abs(abs(x) - .15)))
        lift = .035 * rib * (1 - smooth(.75, .97, rho))
        verts.append((x, y, C * math.sqrt(max(0, 1 - rho * rho)) + lift + .05))
for j in range(N):
    faces += [(j * S + k, j * S + (k + 1) % S, (j + 1) * S + (k + 1) % S, (j + 1) * S + k) for k in range(S)]
faces.append(tuple(range(S)))
add('hat-dome', verts, faces, HATM, True, hat)
verts, faces = [], []
for i, (out, z) in enumerate(((0, .075), (.55, .06), (1, .03), (1, .012), (.5, .036), (-.04, .045))):
    for k in range(S):
        t = 2 * math.pi * k / S
        reach = .055 + .15 * max(0, -math.sin(t)) ** 2.2      # visor toward the viewer
        verts.append(((A + reach * out) * math.cos(t), (B + reach * out) * math.sin(t), z - .02 * out * max(0, -math.sin(t))))
rings = 6
for i in range(rings):
    j = (i + 1) % rings
    faces += [(i * S + k, i * S + (k + 1) % S, j * S + (k + 1) % S, j * S + k) for k in range(S)]
add('hat-brim', verts, faces, HATM, True, hat)
star('hat-star', .075, VIOLET, (0, -B * .93, .19), (math.radians(-16), 0, 0), 5, .45, .03, hat)

# ---------- render / export
a = args()
print('TRIS', tris())
if a and a[0].endswith('.glb'):
    export(a[0], root)
elif a:
    draft = 'draft' in a
    area((-5, -7, 8), (0, 0, 2.5), 5, 1000, '#ffffff')
    area((6, -3, 4), (0, 0, 2), 3, 420, '#c9a8ff')
    area((-3, 6, 6), (0, 0, 3), 4, 600, '#a9c8ff')
    area((-2, -8, .8), (0, 0, 1), 4, 110, '#ffffff')
    root.rotation_euler = (0, 0, math.radians(-13))
    close = 'close' in a
    shoot(a[0], (1.2, -8, 4.2) if close else (0, -13.5, 3.2), (0, 0, 1.75) if close else (0, 0, 2.85), 70 if close else 64, (700, 700) if draft else (1200, 1200), 24 if draft else 72)
