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

# ---------- the site's watch ----------
sys.path.insert(0, str(HERE)); import watch_lib as wl
from mathutils import Matrix
watch = wl.Watch('default').root

# ---------- the box (mm) ----------
BW, BD, BH = 112, 96, 34
box('base', (BW, BD, BH), (0, 0, BH / 2), lacq, bevel=3.0, segs=6)
box('bed', (BW - 8, BD - 8, 2), (0, 0, BH - 0.6), velvet, bevel=0.8, segs=3)
c = box('cushion', (48, 50, 34), (0, 0, 0), cush, bevel=0, parent=root)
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

# watch closed around the cushion, tilted toward the lens
R = Matrix.Rotation(math.radians(-6), 4, 'Z') @ Matrix.Rotation(math.radians(24), 4, 'X')
P0 = Matrix.Translation((0, 0.004, 0.001 * (BH + 27)))
watch.matrix_world = P0 @ R @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Diagonal((0.001, 0.001, 0.001, 1))
q = P0 @ R @ Matrix.Translation((0, 0, -0.0235)); c.location = q.to_translation() * 1000; c.rotation_euler = q.to_euler()

# ground
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=600)
me = bpy.data.meshes.new('ground'); bm.to_mesh(me); bm.free(); link(bpy.data.objects.new('ground', me), m=stone)

# ---------- light: side key, rim, a strip above for the lacquer ----------
def area(name, size, loc, power, color=(1, 0.95, 0.88), aim=(0, 0, 0.045)):
    ld = bpy.data.lights.new(name, 'AREA'); ld.shape = 'RECTANGLE'; ld.size, ld.size_y = size; ld.energy = power; ld.color = color
    ob = bpy.data.objects.new(name, ld); scn.collection.objects.link(ob); ob.location = loc
    ob.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return ob
area('key', (0.55, 0.28), (-0.42, -0.16, 0.36), 9)
area('rim', (0.08, 0.7), (0.34, 0.32, 0.26), 8, (1, 0.97, 0.92))
area('top', (0.7, 0.12), (0.02, -0.12, 0.55), 4, (1, 1, 1))
area('fill', (0.5, 0.5), (0.45, -0.45, 0.18), 1.1, (0.9, 0.93, 1))
w = bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.004, 0.0035, 0.003, 1)

# ---------- camera: 85 mm, shallow depth of field on the dial ----------
cd = bpy.data.cameras.new('cam'); cd.lens = 85; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36
cam = bpy.data.objects.new('cam', cd); scn.collection.objects.link(cam); scn.camera = cam
target = Vector((0, 0.010, 0.060)); cam.location = (0.085, -0.32, 0.21)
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
