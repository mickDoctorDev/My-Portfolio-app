"""Shared helpers for the opening-scene models. Run a model with:
blender --background --factory-startup --python design/blender/airdrop.py -- <render.png> [draft|poster]
blender --background --factory-startup --python design/blender/airdrop.py -- <model.glb>"""
import bpy, bmesh, math, sys
from mathutils import Vector

FONT = '/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf'
_mats = {}

def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c] + [1]

def mat(name, color, metallic=0, rough=.4, emit=0, coat=0):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(color)
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = srgb(color)
        b.inputs['Emission Strength'].default_value = emit
    _mats[name] = m
    return m

def add(name, verts, faces, material, smooth=True, parent=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    return link(name, me, material, smooth, parent)

def link(name, me, material, smooth=True, parent=None):
    me.materials.append(material)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = parent
    return o

def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler, o.parent = loc, rot, parent
    return o

def rbox(name, size, loc, material, bevel=.03, seg=3, rot=(0, 0, 0), parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(size) * .499), segments=seg, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(name, me, material, bool(bevel), parent)
    if bevel:
        o.modifiers.new('normals', 'WEIGHTED_NORMAL').keep_sharp = True
    o.location, o.rotation_euler = loc, rot
    return o

def tube(name, points, radius, material, sides=8, closed=False, parent=None, on_sphere=False):
    pts = [Vector(p) for p in points]
    n = len(pts); verts = []; faces = []
    for i, p in enumerate(pts):
        a = pts[(i - 1) % n] if closed or i else p
        b = pts[(i + 1) % n] if closed or i < n - 1 else p
        d = (b - a).normalized()
        up = p if on_sphere else Vector((0, 0, 1)) if abs(d.z) < .95 else Vector((0, 1, 0))
        u = d.cross(up).normalized(); v = d.cross(u)
        verts += [p + radius * (math.cos(t) * u + math.sin(t) * v) for t in (2 * math.pi * k / sides for k in range(sides))]
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        faces += [(i * sides + k, i * sides + (k + 1) % sides, j * sides + (k + 1) % sides, j * sides + k) for k in range(sides)]
    if not closed:
        faces += [tuple(range(sides)), tuple(range((n - 1) * sides, n * sides))]
    return add(name, verts, faces, material, True, parent)

def lathe(name, profile, material, sides=64, parent=None):
    """profile: (radius, z) from top to bottom."""
    n = len(profile)
    verts = [(r * math.cos(2 * math.pi * k / sides), r * math.sin(2 * math.pi * k / sides), z) for r, z in profile for k in range(sides)]
    faces = [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(n - 1) for k in range(sides)]
    o = add(name, verts, faces, material, True, parent)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    return o

def star(name, radius, material, loc, rot=(0, 0, 0), points=4, inner=.32, depth=.012, parent=None):
    """Flat star standing in the XZ plane, facing -Y before rotation."""
    ring = []
    for i in range(points * 2):
        a = math.pi / 2 + i * math.pi / points
        r = radius * (inner if i % 2 else 1)
        ring.append((math.cos(a) * r, math.sin(a) * r))
    n = len(ring)
    verts = [(x, 0, z) for x, z in ring] + [(x, -depth, z) for x, z in ring]
    faces = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = add(name, verts, faces, material, False, parent)
    o.location, o.rotation_euler = loc, rot
    return o

def text(name, body, size, material, loc, rot=(math.pi / 2, 0, 0), depth=.006, parent=None, spacing=1.0):
    c = bpy.data.curves.new(name, 'FONT')
    c.body, c.size, c.extrude, c.align_x, c.align_y, c.space_character = body, size, depth, 'CENTER', 'CENTER', spacing
    c.resolution_u = 3
    c.font = bpy.data.fonts.load(FONT, check_existing=True)
    tmp = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(tmp)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    me.materials.clear()
    o = link(name, me, material, False, parent)
    o.location, o.rotation_euler = loc, rot
    return o

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()

def area(loc, target, size, power, color):
    d = bpy.data.lights.new('light', 'AREA')
    d.size, d.energy, d.color = size, power, srgb(color)[:3]
    o = bpy.data.objects.new('light', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def shoot(path, cam, target, lens=60, res=(1200, 1200), samples=72):
    s = bpy.context.scene
    w = bpy.data.worlds.new('w'); s.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = srgb('#3a3566'); bg.inputs[1].default_value = .6
    c = bpy.data.cameras.new('cam'); c.lens = lens
    o = bpy.data.objects.new('cam', c); s.collection.objects.link(o)
    o.location = cam
    o.rotation_euler = (Vector(target) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler()
    s.camera = o
    s.render.engine = 'CYCLES'
    try:
        p = bpy.context.preferences.addons['cycles'].preferences
        p.compute_device_type = 'METAL'; p.get_devices()
        for d in p.devices: d.use = True
        s.cycles.device = 'GPU'
    except Exception as e:
        print('GPU unavailable, rendering on CPU:', e)
    s.cycles.samples, s.cycles.use_denoising = samples, True
    s.render.resolution_x, s.render.resolution_y = res
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.film_transparent = 'poster' in args()
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)

def args():
    return sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []

def tris():
    dg = bpy.context.evaluated_depsgraph_get(); n = 0
    for o in bpy.data.objects:
        if o.type == 'MESH':
            me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); n += len(me.loop_triangles)
    return n

def rounded(points, radius, steps=8):
    """Round the corners of a closed XZ outline."""
    out, n = [], len(points)
    for i, p in enumerate(points):
        p, a, b = Vector(p), Vector(points[i - 1]), Vector(points[(i + 1) % n])
        r = min(radius, (a - p).length * .49, (b - p).length * .49)
        s, e = p + (a - p).normalized() * r, p + (b - p).normalized() * r
        out += [tuple((1 - t) ** 2 * s + 2 * t * (1 - t) * p + t * t * e) for t in (k / steps for k in range(steps + 1))]
    return out

def slab(name, outline, depth, material, bevel=.03, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    """Extrude an XZ outline along Y with soft edges."""
    n = len(outline)
    verts = [(x, -depth / 2, z) for x, z in outline] + [(x, depth / 2, z) for x, z in outline]
    faces = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = add(name, verts, faces, material, True, parent)
    o.location, o.rotation_euler = loc, rot
    if bevel:
        m = o.modifiers.new('soft', 'BEVEL')
        m.width, m.segments, m.limit_method, m.angle_limit = bevel, 4, 'ANGLE', math.radians(50)
    o.modifiers.new('normals', 'WEIGHTED_NORMAL').keep_sharp = True
    return o

def export(path, root, *moving):
    """One mesh per material under the root and under each part the site animates."""
    bpy.context.view_layer.update()
    groups = [root, *moving]
    def owner(o):
        while o not in groups: o = o.parent
        return o
    dg = bpy.context.evaluated_depsgraph_get()
    piles = {}
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        g = owner(o)
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
        me.transform(g.matrix_world.inverted() @ o.matrix_world)
        piles.setdefault((g, me.materials[0]), []).append(me)
    old = [o for o in bpy.data.objects if o not in groups]
    for (g, m), meshes in piles.items():
        parts = []
        for me in meshes:
            p = bpy.data.objects.new(f'{g.name}-{m.name}', me)
            bpy.context.scene.collection.objects.link(p); parts.append(p)
        bpy.ops.object.select_all(action='DESELECT')
        for p in parts: p.select_set(True)
        bpy.context.view_layer.objects.active = parts[0]
        if len(parts) > 1: bpy.ops.object.join()
        parts[0].parent = g
    for o in old: bpy.data.objects.remove(o)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_texcoords=False, export_yup=True,
                              export_animations=False, export_cameras=False, export_lights=False)
    print('EXPORTED', path, len(piles), 'meshes')
