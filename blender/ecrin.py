# CHRONOS — Pl. 03 "L'écrin", built and rendered with Blender (Cycles), headless.
# Units: the watch and the box are modelled in millimetres under a root scaled 0.001,
# so the camera, the lights and the depth of field work in real metres.
import bpy, bmesh, math, sys
from pathlib import Path
from mathutils import Vector, Euler

HERE = Path(__file__).resolve().parent
OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else str(HERE / 'renders' / 'pl_ecrin.png')
RES = (int(sys.argv[-2]), int(sys.argv[-1])) if len(sys.argv) > 3 and sys.argv[-1].isdigit() else (960, 1200)
SAMPLES = int(__import__('os').environ.get('SAMPLES', 160))
TEX = str(HERE / 'assets' / 'tex') + '/'

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
root = bpy.data.objects.new('root_mm', None); scn.collection.objects.link(root); root.scale = (0.001,) * 3

# ---------- materials ----------
def mat(name, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for k, v in kw.items():
        if k in b.inputs: b.inputs[k].default_value = v
    return m, b
def rgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [a]

steel, _ = mat('steel', **{'Base Color': rgb('#d6d9dd'), 'Metallic': 1.0, 'Roughness': 0.2})
brushed, bb = mat('brushed', **{'Base Color': rgb('#d6d9dd'), 'Metallic': 1.0, 'Roughness': 0.26, 'Anisotropic': 0.6})
polish, _ = mat('polish', **{'Base Color': rgb('#e3e5e8'), 'Metallic': 1.0, 'Roughness': 0.05})
gold, _ = mat('champagne', **{'Base Color': rgb('#d9bd86'), 'Metallic': 1.0, 'Roughness': 0.14})
blued, _ = mat('blued', **{'Base Color': rgb('#2b52d6'), 'Metallic': 1.0, 'Roughness': 0.18})
sapph, _ = mat('sapphire', **{'Base Color': (1, 1, 1, 1), 'Transmission Weight': 1.0, 'Roughness': 0.0, 'IOR': 1.77})
lacq, _ = mat('lacquer', **{'Base Color': rgb('#060606'), 'Roughness': 0.18, 'Coat Weight': 1.0, 'Coat Roughness': 0.02})
velvet, _ = mat('velvet', **{'Base Color': rgb('#060505'), 'Roughness': 1.0, 'Sheen Weight': 0.22, 'Sheen Roughness': 0.5, 'Sheen Tint': rgb('#3a3027')})
cush, _ = mat('velvet_bronze', **{'Base Color': rgb('#2a2018'), 'Roughness': 1.0, 'Sheen Weight': 0.85, 'Sheen Roughness': 0.4, 'Sheen Tint': rgb('#a88d6a')})
leather, lb = mat('leather', **{'Base Color': rgb('#0d0c0b'), 'Roughness': 0.55, 'Coat Weight': 0.08, 'Coat Roughness': 0.35})
stone, sb = mat('stone', **{'Base Color': rgb('#141210'), 'Roughness': 0.55})

# sunburst dial: printed artwork + anisotropic reflection brushed around the centre
dial, db = mat('dial', **{'Metallic': 0.35, 'Roughness': 0.32, 'Anisotropic': 0.85, 'Coat Weight': 0.4, 'Coat Roughness': 0.05})
nt = dial.node_tree; N = nt.nodes; L = nt.links
tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
mp.inputs['Scale'].default_value = (1 / 33.2, 1 / 33.2, 1); mp.inputs['Location'].default_value = (0.5, 0.5, 0)
img = N.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(TEX + 'dial.png'); img.extension = 'CLIP'
L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], img.inputs['Vector']); L.new(img.outputs['Color'], db.inputs['Base Color'])
tg = N.new('ShaderNodeTangent'); tg.direction_type = 'RADIAL'; tg.axis = 'Z'; L.new(tg.outputs['Tangent'], db.inputs['Tangent'])
tgc = brushed.node_tree.nodes.new('ShaderNodeTangent'); tgc.direction_type = 'RADIAL'; tgc.axis = 'Z'
brushed.node_tree.links.new(tgc.outputs['Tangent'], bb.inputs['Tangent'])

# lid lining: velvet with the monogram foil-stamped in gold
foil = bpy.data.materials.new('lining'); foil.use_nodes = True
ft = foil.node_tree; FN = ft.nodes; FL = ft.links
for n in list(FN): FN.remove(n)
out = FN.new('ShaderNodeOutputMaterial')
vb = FN.new('ShaderNodeBsdfPrincipled'); vb.inputs['Base Color'].default_value = rgb('#060505'); vb.inputs['Roughness'].default_value = 1
vb.inputs['Sheen Weight'].default_value = 0.22; vb.inputs['Sheen Roughness'].default_value = 0.45; vb.inputs['Sheen Tint'].default_value = rgb('#3a3027')
gb = FN.new('ShaderNodeBsdfPrincipled'); gb.inputs['Base Color'].default_value = rgb('#d4b57c'); gb.inputs['Metallic'].default_value = 1; gb.inputs['Roughness'].default_value = 0.3
mx = FN.new('ShaderNodeMixShader'); fi = FN.new('ShaderNodeTexImage'); fi.image = bpy.data.images.load(TEX + 'foil.png'); fi.image.colorspace_settings.name = 'Non-Color'
FL.new(fi.outputs['Color'], mx.inputs['Fac']); FL.new(vb.outputs['BSDF'], mx.inputs[1]); FL.new(gb.outputs['BSDF'], mx.inputs[2]); FL.new(mx.outputs['Shader'], out.inputs['Surface'])

lt = leather.node_tree; ln = lt.nodes.new('ShaderNodeTexVoronoi'); ln.inputs['Scale'].default_value = 9
bp = lt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.12; bp.inputs['Distance'].default_value = 0.00008
lt.links.new(ln.outputs['Distance'], bp.inputs['Height']); lt.links.new(bp.outputs['Normal'], lb.inputs['Normal'])
# faint variation in the stone so the reflections are not perfect
ns = sb.id_data.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 0.08
cr = sb.id_data.nodes.new('ShaderNodeMapRange'); cr.inputs['To Min'].default_value = 0.42; cr.inputs['To Max'].default_value = 0.7
sb.id_data.links.new(ns.outputs['Fac'], cr.inputs['Value']); sb.id_data.links.new(cr.outputs['Result'], sb.inputs['Roughness'])

# ---------- geometry helpers ----------
def link(ob, parent=root, m=None):
    scn.collection.objects.link(ob); ob.parent = parent
    if m: ob.data.materials.append(m)
    return ob
def smooth(ob, angle=35):
    for p in ob.data.polygons: p.use_smooth = True
    mod = ob.modifiers.new('sm', 'NODES') if False else None
    ob.data.set_sharp_from_angle(angle=math.radians(angle)) if hasattr(ob.data, 'set_sharp_from_angle') else None
def spun(name, prof, m, steps=192):
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=steps, use_merge=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me), m=m); smooth(ob, 40); return ob
def box(name, size, loc, m, bevel=0.5, segs=4, parent=root, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me), parent, m); ob.location = loc; ob.rotation_euler = rot
    if bevel: b = ob.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = segs; b.limit_method = 'NONE'
    for p in me.polygons: p.use_smooth = True
    return ob
def cyl(name, r, h, loc, m, verts=96, parent=root, rot=(0, 0, 0), bevel=0.0):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me), parent, m); ob.location = loc; ob.rotation_euler = rot
    if bevel: b = ob.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    smooth(ob, 40); return ob

# ---------- the watch (mm), dial facing +Z ----------
watch = bpy.data.objects.new('watch', None); scn.collection.objects.link(watch); watch.parent = root
W = dict(parent=watch)
def wspun(name, prof, m): ob = spun(name, prof, m); ob.parent = watch; return ob
wspun('case', [(17, -2.6), (19.6, -2.6), (20.3, -1.8), (20.6, -0.6), (20.6, 0.6), (20.3, 1.6), (19.6, 2.3), (18.8, 2.5), (17, 2.5)], brushed)
wspun('bezel', [(16.7, 2.5), (18.8, 2.5), (19.05, 2.8), (19.0, 3.2), (18.4, 3.7), (17.6, 3.9), (17.0, 3.9), (16.7, 3.7)], polish)
wspun('back', [(11.2, -3.35), (16.5, -3.5), (18.6, -3.35), (19.4, -3.0), (19.6, -2.6), (17, -2.6), (11.2, -2.75)], brushed)
for sx in (-1, 1):
    for sy in (-1, 1):
        box('lug', (3.2, 8.4, 3.8), (sx * 12.4, sy * 21.2, -0.3), steel, bevel=0.9, segs=5, parent=watch, rot=(0, 0, -sx * sy * 0.1))
cyl('crystal', 16.95, 0.6, (0, 0, 3.55), sapph, parent=watch, bevel=0.2)
cyl('backglass', 11.3, 0.35, (0, 0, -3.05), sapph, parent=watch)
d = cyl('dial', 16.6, 0.3, (0, 0, 1.48), dial, parent=watch, verts=192)
for i in range(12):
    a = i / 12 * 2 * math.pi
    for o in ((-0.65, 0.65) if i == 0 else (0,)):
        box('index', (0.8, 2.6, 0.3), (math.sin(a) * 13 + math.cos(a) * o, math.cos(a) * 13 - math.sin(a) * o, 1.78), gold, bevel=0.08, segs=2, parent=watch, rot=(0, 0, -a))
def dauphine(name, length, w, tail, z, ang, m, hub):
    bm = bmesh.new()
    B = bm.verts.new((0, -tail, 0.09)); T = bm.verts.new((0, length, 0.09))
    Lv = bm.verts.new((-w, 0.6, 0)); Rv = bm.verts.new((w, 0.6, 0))
    bm.faces.new((B, Lv, T)); bm.faces.new((B, T, Rv))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me), watch, m); ob.location = (0, 0, z); ob.rotation_euler = (0, 0, ang)
    so = ob.modifiers.new('sol', 'SOLIDIFY'); so.thickness = 0.08
    cyl(name + '_hub', hub, 0.22, (0, 0, z + 0.05), m, verts=48, parent=watch)
    return ob
dauphine('hour', 9.2, 0.95, 1.6, 1.88, -math.radians((10 + 10 / 60) * 30), gold, 1.15)
dauphine('minute', 13.4, 0.72, 2.0, 2.1, -math.radians(10 * 6), gold, 0.85)
sec = box('seconds', (0.16, 18.4, 0.06), (0, 5.8, 2.3), blued, bevel=0, parent=watch)
sp = bpy.data.objects.new('secpivot', None); scn.collection.objects.link(sp); sp.parent = watch; sp.rotation_euler = (0, 0, -math.radians(216))
sec.parent = sp; cyl('sec_hub', 0.5, 0.25, (0, 0, 2.32), blued, verts=32, parent=sp); cyl('sec_cw', 0.7, 0.08, (0, -2.6, 2.3), blued, verts=32, parent=sp)
crown = cyl('crown', 2.3, 2.6, (22.5, 0, 0), steel, verts=36, parent=watch, rot=(0, math.pi / 2, 0), bevel=0.25)
for k in range(30):
    a = k / 30 * 2 * math.pi
    box('knurl', (2.2, 0.26, 0.26), (22.5, math.cos(a) * 2.33, math.sin(a) * 2.33), steel, bevel=0.06, segs=1, parent=watch, rot=(a, 0, 0))
cyl('crowncap', 1.9, 0.25, (23.85, 0, 0), polish, verts=48, parent=watch, rot=(0, math.pi / 2, 0), bevel=0.08)
cyl('stem', 0.8, 1.4, (20.8, 0, 0), steel, verts=24, parent=watch, rot=(0, math.pi / 2, 0))

from mathutils import Matrix
def strap(name, pts):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.extrude = 10; cu.resolution_u = 24
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp_, (x, y) in zip(sp.bezier_points, pts):
        bp_.co = (x, y, 0); bp_.handle_left_type = bp_.handle_right_type = 'AUTO'
    ob = bpy.data.objects.new(name, cu); scn.collection.objects.link(ob); ob.parent = watch
    ob.matrix_basis = Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    ob.data.materials.append(leather)
    so = ob.modifiers.new('sol', 'SOLIDIFY'); so.thickness = 1.5; so.offset = 0
    return ob
up = [(22.6, -0.6), (26.2, -1.5), (28.8, -4.8), (29.4, -9.5), (27.6, -14.2), (23.5, -17.2), (16, -18.4)]
strap('strap_12', up); strap('strap_6', [(-x, y) for x, y in up])
for sy in (-1, 1): cyl('springbar', 0.4, 24.6, (0, sy * 22.6, -0.6), steel, verts=16, parent=watch, rot=(0, math.pi / 2, 0))

# ---------- the box (mm) ----------
BW, BD, BH = 112, 96, 34
box('base', (BW, BD, BH), (0, 0, BH / 2), lacq, bevel=3.0, segs=6)
box('bed', (BW - 8, BD - 8, 2), (0, 0, BH - 0.6), velvet, bevel=0.8, segs=3)
c = box('cushion', (50, 38, 17), (0, 4, BH + 6.5), cush, bevel=0, parent=root)
ss = c.modifiers.new('sub', 'SUBSURF'); ss.levels = ss.render_levels = 3
ca = c.data.attributes.get('crease_edge') or c.data.attributes.new('crease_edge', 'FLOAT', 'EDGE')
for i in range(len(c.data.edges)): ca.data[i].value = 0.2
piv = bpy.data.objects.new('lid_pivot', None); scn.collection.objects.link(piv); piv.parent = root
piv.location = (0, BD / 2, BH); piv.rotation_euler = (math.radians(-108), 0, 0)
box('lid', (BW, BD, 9), (0, -BD / 2, 4.5), lacq, bevel=3.0, segs=6, parent=piv)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
for v in bm.verts: v.co = Vector((v.co.x * (BW - 10), v.co.y * (BD - 10), 0))
bm.verts.ensure_lookup_table()
uv = bm.loops.layers.uv.new()
for f in bm.faces:
    for lp in f.loops: lp[uv].uv = (lp.vert.co.x / (BW - 10) + 0.5, lp.vert.co.y / (BD - 10) + 0.5)
me = bpy.data.meshes.new('lining'); bm.to_mesh(me); bm.free()
lin = link(bpy.data.objects.new('lining', me), piv, foil); lin.location = (0, -BD / 2, -0.06); lin.rotation_euler = (math.pi, 0, 0)
# the foil artwork is square: stretch the UVs so it keeps its proportions on the rectangular lining
for lp in me.loops:
    u, v = me.uv_layers[0].data[lp.index].uv
    me.uv_layers[0].data[lp.index].uv = ((u - 0.5) * (BW - 10) / 62 + 0.5, (v - 0.5) * (BD - 10) / 62 + 0.5)
fi.extension = 'CLIP'

# watch resting on the cushion, tilted toward the lens, at 10:10
watch.location = (0, 3, BH + 6.5 + 7.5 + 3.2)
watch.rotation_euler = Euler((math.radians(22), 0, math.radians(-6)), 'XYZ')

# ground
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=600)
me = bpy.data.meshes.new('ground'); bm.to_mesh(me); bm.free(); link(bpy.data.objects.new('ground', me), m=stone)

# ---------- light: side key, rim, a strip above for the lacquer ----------
def area(name, size, loc, power, color=(1, 0.95, 0.88), aim=(0, 0, 0.045)):
    ld = bpy.data.lights.new(name, 'AREA'); ld.shape = 'RECTANGLE'; ld.size, ld.size_y = size; ld.energy = power; ld.color = color
    ob = bpy.data.objects.new(name, ld); scn.collection.objects.link(ob); ob.location = loc
    ob.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return ob
area('key', (0.55, 0.28), (-0.42, -0.16, 0.36), 17)
area('rim', (0.08, 0.7), (0.34, 0.32, 0.26), 14, (1, 0.97, 0.92))
area('top', (0.7, 0.12), (0.02, -0.12, 0.55), 7, (1, 1, 1))
area('fill', (0.5, 0.5), (0.45, -0.45, 0.18), 2.2, (0.9, 0.93, 1))
w = bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.004, 0.0035, 0.003, 1)

# ---------- camera: 85 mm, shallow depth of field on the dial ----------
cd = bpy.data.cameras.new('cam'); cd.lens = 85; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36
cam = bpy.data.objects.new('cam', cd); scn.collection.objects.link(cam); scn.camera = cam
target = Vector((0, 0.008, 0.062)); cam.location = (0.085, -0.32, 0.21)
cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
cd.dof.use_dof = True; cd.dof.focus_object = watch; cd.dof.aperture_fstop = 3.2
cd.clip_start = 0.01

# ---------- render ----------
r = scn.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = RES; r.resolution_percentage = 100
r.filepath = OUT; r.image_settings.file_format = 'PNG'
cy = scn.cycles; cy.device = 'CPU'; cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
cy.use_denoising = True; cy.max_bounces = 8; cy.transmission_bounces = 8; cy.glossy_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False
try: cy.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
scn.view_settings.view_transform = 'AgX'
try: scn.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
scn.view_settings.exposure = 0.0
r.threads_mode = 'AUTO'
bpy.ops.render.render(write_still=True)
print('RENDERED', OUT)
