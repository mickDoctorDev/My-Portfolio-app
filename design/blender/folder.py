import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

reset()
def felt(name, color):
    m = mat(name, color, 0, .85)
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Sheen Weight'].default_value, b.inputs['Sheen Roughness'].default_value = .6, .4
    return m
BLUE = felt('folder-front', '#8fc7ff')
BACK = felt('folder-back', '#6facf0')
WHITE = mat('piping', '#ffffff', 0, .5)
PAPER = mat('paper', '#f7f4ec', 0, .7)
SILVER = mat('silver', '#dfe3f0', .55, .3)
INK = mat('ink', '#14205a', 0, .5)
VIOLET = mat('violet', '#8b4ff5', 0, .3, coat=.6)

root = empty('folder')
W, H = 2.9, 1.9
hw = W / 2
back = [(-hw, 0), (hw, 0), (hw, H + .1), (-.28, H + .1), (-.46, H + .42), (-hw, H + .42)]
slab('back', rounded(back, .17), .13, BACK, .045, (0, .26, 0), (math.radians(-5), 0, 0), root)
pages = empty('pages', parent=root)                                      # rises when the folder opens
page = lambda w, h: rounded([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], .07)
slab('page', page(2.5, 1.98), .03, PAPER, .008, (.06, .13, .1), (math.radians(-3), math.radians(2.5), 0), pages)
slab('page', page(2.5, 1.9), .03, PAPER, .008, (-.04, .05, .1), (math.radians(1), math.radians(-1.5), 0), pages)

front = empty('front', (0, -.06, 0), (math.radians(10), 0, 0), root)     # leans open toward the viewer
FH = 1.66
slab('front-panel', rounded([(-hw, 0), (hw, 0), (hw, FH), (-hw, FH)], .17), .15, BLUE, .055, parent=front)
rbox('hinge', (W - .24, .4, .15), (0, .1, .06), BLUE, .07, 5, parent=root)
face = -.075
def piping(points):
    """Smooth white cord half sunk into the front, clear of the lettering."""
    pts, n = [], len(points)
    for i in range(n - 1):
        p0, p1, p2, p3 = (Vector(points[max(0, min(n - 1, i + k))]) for k in (-1, 0, 1, 2))
        for t in (k / 12 for k in range(12)):
            pts.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    pts.append(Vector(points[-1]))
    tube('piping', [(p.x, face, p.y) for p in pts], .027, WHITE, 8, parent=front)
piping([(-.95, FH - .06), (-.86, 1.42), (-.35, 1.27), (.5, 1.27), (1.1, 1.13), (hw - .02, .84)])
piping([(.72, .02), (.82, .27), (1.1, .45), (hw - .02, .5)])
text('title', 'ME', .72, INK, (.08, face - .004, .86), parent=front, spacing=1.02)
text('title', 'in my school', .42, INK, (.08, face - .004, .42), parent=front, spacing=1.05)

# ---------- one quiet orbit: silver band, a ball and a star
orbit = empty('orbit', (0, .1, .62), (math.radians(17), math.radians(-9), 0), root)
RX, RY = 2.2, 1.5
S, prof = 128, ((-.022, -.085), (.022, -.085), (.022, .085), (-.022, .085))
verts = [((RX + o) * math.cos(t), (RY + o) * math.sin(t), z) for t in (2 * math.pi * k / S for k in range(S)) for o, z in prof]
faces = [(k * 4 + i, k * 4 + (i + 1) % 4, ((k + 1) % S) * 4 + (i + 1) % 4, ((k + 1) % S) * 4 + i) for k in range(S) for i in range(4)]
band = add('band', verts, faces, SILVER, True, orbit)
band.modifiers.new('soft', 'BEVEL').width = .012
band.modifiers.new('normals', 'WEIGHTED_NORMAL')

ball = empty('ball', (-1.6, -1.03, .42), (.3, .2, .5), orbit)
BR = .34
lathe('ball-body', [(BR * math.sin(math.pi * i / 24), BR * math.cos(math.pi * i / 24)) for i in range(25)], BLUE, 40, ball)
seam = []
for i in range(80):                     # tennis-ball seam
    t = 2 * math.pi * i / 80
    v = Vector((math.cos(t) * .74 + .26 * math.cos(3 * t), math.sin(t) * .74 - .26 * math.sin(3 * t), .88 * math.sin(2 * t))).normalized() * BR
    seam.append(v)
tube('ball-seam', seam, .022, WHITE, 8, True, ball, on_sphere=True)
star('orbit-star', .24, VIOLET, (1.86, -.8, .36), (0, math.radians(12), math.radians(14)), 5, .5, .09, orbit)
bpy.data.objects['orbit-star'].modifiers.new('soft', 'BEVEL').width = .025

a = args()
print('TRIS', tris())
if a and a[0].endswith('.glb'):
    export(a[0], root, orbit, front, pages)
elif a:
    draft = 'draft' in a
    area((-4, -6, 6), (0, 0, 1), 4, 760, '#ffffff')
    area((5, -3, 3), (0, 0, 1), 3, 220, '#c9a8ff')
    area((0, 6, 5), (0, 0, 1), 4, 420, '#a9c8ff')
    root.rotation_euler = (0, 0, math.radians(12))
    shoot(a[0], (0, -11, 2.7), (0, 0, .95), 84, (700, 700) if draft else (1200, 1200), 24 if draft else 72)
