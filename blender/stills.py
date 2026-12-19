# CHRONOS — still lifes (établi, marbre, outils) with the site's watch, Cycles.
# usage: python3 stills.py KIND OUT W H SAMPLES
import sys, json, math, tempfile
from pathlib import Path
kind, OUT, RW, RH, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
HERE = Path(__file__).resolve().parent
nojobs = Path(tempfile.gettempdir()) / 'chronos_nojobs.json'; nojobs.write_text('[]')
sys.argv = [str(HERE / 'render_watch.py'), str(nojobs)]
src = (HERE / 'render_watch.py').read_text()
__file__ = str(HERE / 'render_watch.py')
exec(src[:src.index("cd = bpy.data.cameras.new")])          # import + house materials + apply_look()
import bmesh
from mathutils import Vector, Matrix, Euler

looks['default'] = {'col': 'noctis', 'metal': {'color': 0xd9dce1, 'rough': 0.3}, 'hands': 0xd9bd86, 'strap': 0x141312, 'skeleton': False,
                    'noIdx': False, 'noSec': False, 'chrono': False, 'rubber': False, 'dial': {'side': 0x101010}}
apply_look('default')
mm = lambda x, y, z: Vector((x, y, z)) * 0.001            # Blender axes, millimetres -> metres
def hide_parts(names):
    for n in names:
        for o in part_meshes(n): o.hide_render = True

def newmat(name, color, rough, metal=0.0, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = bsdf(m)
    b.inputs['Base Color'].default_value = srgb(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m, b
def textured(m, b, img, scale, as_bump=0.0, color=True):
    nt = m.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3
    ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = bpy.data.images.load(img); ti.interpolation = 'Cubic'
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], ti.inputs['Vector'])
    if color:
        mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
        mul.inputs[7].default_value = b.inputs['Base Color'].default_value
        nt.links.new(ti.outputs['Color'], mul.inputs[6]); nt.links.new(mul.outputs[2], b.inputs['Base Color'])
    if as_bump:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = as_bump; bp.inputs['Distance'].default_value = 0.0003
        nt.links.new(ti.outputs['Color'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return ti

def obj_from_bm(name, bm, m, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
        if hasattr(me, 'set_sharp_from_angle'): me.set_sharp_from_angle(angle=math.radians(40))
    ob = bpy.data.objects.new(name, me); scn.collection.objects.link(ob); ob.data.materials.append(m)
    ob.location = loc; ob.rotation_euler = rot; return ob
def lathe(name, prof, m, loc=(0, 0, 0)):      # profile in (r, z) millimetres
    bm = bmesh.new(); vs = [bm.verts.new((r * 0.001, 0, z * 0.001)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=128, use_merge=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm(name, bm, m, loc)
def cylx(name, r, length, m, loc, segs=32, r2=None, smooth=True):   # cylinder along X, millimetres
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r * 0.001, radius2=(r2 if r2 is not None else r) * 0.001, depth=length * 0.001)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'))
    return obj_from_bm(name, bm, m, loc, smooth=smooth)
def cylz(name, r, h, m, loc, segs=32):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r * 0.001, radius2=r * 0.001, depth=h * 0.001)
    return obj_from_bm(name, bm, m, loc)
def group(name, loc=(0, 0, 0), rot=(0, 0, 0)):
    g = bpy.data.objects.new(name, None); scn.collection.objects.link(g); g.location = loc; g.rotation_euler = rot; return g
def tweezers(m):
    g = group('tweezers')
    for sg in (-1, 1):
        bm = bmesh.new(); vs = [bm.verts.new(v) for v in [(0, -0.0003, 0), (0.08, -0.0023, 0), (0.08, 0.0023, 0), (0, 0.0003, 0)]]
        f = bm.faces.new(vs); ext = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, verts=[e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)], vec=(0, 0, 0.00055))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        b = obj_from_bm('blade', bm, m, (0, 0, sg * 0.0005 - 0.00027), (0, -sg * 0.028, 0), smooth=False)
        bv = b.modifiers.new('bev', 'BEVEL'); bv.width = 0.00012; bv.segments = 2
        b.parent = g
    return g
def screwdriver(cap, steel_m):
    g = group('screwdriver')
    knurl, _ = newmat('knurl', 0xc9ccd0, 0.35, 1.0)
    capm, _ = newmat('cap', cap, 0.22, 1.0)
    for o in (cylx('handle', 2.6, 30, knurl, mm(15, 0, 0), segs=18, smooth=False), cylx('cap', 2.7, 3, capm, mm(31.5, 0, 0), segs=40),
              cylx('blade', 0.65, 24, steel_m, mm(-12, 0, 0), segs=16), cylx('tip', 0.65, 2.6, steel_m, mm(-25.3, 0, 0), segs=16, r2=0.22)):
        o.parent = g
    return g
def loupe(glass_m):
    g = group('loupe'); black, _ = newmat('loupe', 0x121212, 0.5, 0.1)
    lathe('loupe_body', [(8.2, 0), (11.5, 0), (11.5, 15), (9.4, 15), (9.4, 1.4), (8.2, 1.4)], black).parent = g
    cylz('lens', 9.4, 0.6, glass_m, mm(0, 0, 9)).parent = g
    return g
def copy_of(name, m=None):
    src = bpy.data.objects[name]; ob = bpy.data.objects.new(name + '_copy', src.data.copy()); scn.collection.objects.link(ob)
    if m: ob.data.materials.clear(); ob.data.materials.append(m)
    return ob

# ----- shared light rig: a soft sun for long shadows + fill, dark world -----
sun_d = bpy.data.lights.new('sun', 'SUN'); sun_d.energy = 3.2; sun_d.angle = math.radians(4); sun_d.color = (1, 0.94, 0.86)
sun = bpy.data.objects.new('sun', sun_d); scn.collection.objects.link(sun)
def aim_sun(frm): sun.rotation_euler = (Vector((0, 0, 0)) - Vector(frm)).to_track_quat('-Z', 'Y').to_euler()
fill_d = bpy.data.lights.new('fill2', 'AREA'); fill_d.size = 0.5; fill_d.energy = 6; fill_d.color = (0.9, 0.93, 1)
fill = bpy.data.objects.new('fill2', fill_d); scn.collection.objects.link(fill)
for n in ('key', 'rim', 'top', 'fill'):
    if bpy.data.objects.get(n): bpy.data.objects[n].hide_render = True
glass_m = MAT['crystal']; steel_m = MAT['steel']
leather_m, lb = newmat('mat_leather', 0x2a2119, 0.78, 0.0, **{'Specular IOR Level': 0.25})
ground = lambda m: obj_from_bm('ground', (lambda bm: (bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.6), bm)[1])(bmesh.new()), m, smooth=False)

cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); scn.collection.objects.link(cam); scn.camera = cam
cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.clip_start = 0.005
def shoot(pos, target, fov_v, fstop, focus):
    cam.location = mm(*pos); cam.rotation_euler = (mm(*target) - mm(*pos)).to_track_quat('-Z', 'Y').to_euler()
    cd.lens = 12 / math.tan(math.radians(fov_v) / 2)
    cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop; cd.dof.focus_distance = (mm(*focus) - mm(*pos)).length

if kind == 'etabli':
    textured(leather_m, lb, WEB + 'grain.png', 11, as_bump=0.12); ground(leather_m)
    black, _ = newmat('holder', 0x151515, 0.4, 0.6)
    lathe('holder', [(14, 0), (24, 0), (24, 4.6), (17, 4.6), (17, 3.1), (14, 3.1)], black)
    hide_parts(['strap', 'crystal', 'bezel', 'case', 'back', 'dial', 'sec', 'min', 'hour', 'hourW', 'minW', 'cannon', 'crown', 'stem', 'keyless'])
    for o in objs('pusher_'): o.hide_render = True
    root.matrix_world = Matrix.Translation(mm(0, 0, 4.2)) @ Matrix.Rotation(0.6, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((0.001, 0.001, 0.001, 1))
    tw = tweezers(steel_m); tw.location = mm(9, -5, 15)
    d = Vector((1, 0.4, 0.42)).normalized(); tw.rotation_euler = d.to_track_quat('X', 'Z').to_euler()
    gear = copy_of('T_0'); gear.parent = tw; gear.scale = (0.001,) * 3
    gear.rotation_euler = (math.pi / 2, 0, 0); gear.location = (-0.0031, 0, 0)
    lp = loupe(glass_m); lp.location = mm(-44, 14, 0)
    sd = screwdriver(0xd9bd86, steel_m); sd.location = mm(-6, -33, 2.6); sd.rotation_euler = (0, 0, 0.16)
    aim_sun((-1.4, 0.3, 1.2)); fill.location = mm(90, -120, 40); fill.rotation_euler = (Vector((0, 0, 0)) - fill.location).to_track_quat('-Z', 'Y').to_euler()
    shoot((16, -68, 70), (3, -4, 5), 28, 9.0, (2, 0, 6))
elif kind == 'marbre':
    mar, mb = newmat('marble', 0xffffff, 0.18, 0.0, **{'Coat Weight': 0.7, 'Coat Roughness': 0.05})
    textured(mar, mb, WEB + 'marble.png', 1 / 0.6); ground(mar)
    hide_parts(['strap'])
    root.matrix_world = Matrix.Translation(mm(-4, -12, 3.5)) @ Matrix.Rotation(0.55, 4, 'Z') @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Diagonal((0.001, 0.001, 0.001, 1))
    wg = copy_of('C_0'); wg.scale = (0.001,) * 3; wg.rotation_euler = (math.pi / 2, 0, 0.4); wg.location = mm(28, 26, 0.05)
    for x, y in ((20, 38), (34, 14)): cylz('screw', 0.9, 0.5, MAT['blued'], mm(x, y, 0.25), segs=24)
    aim_sun((-1.6, 0.4, 0.55)); sun_d.energy = 3.6; fill.location = mm(60, -120, 80); fill_d.energy = 4
    fill.rotation_euler = (Vector((0, 0, 0)) - fill.location).to_track_quat('-Z', 'Y').to_euler()
    shoot((8, -96, 170), (2, 8, 0), 30, 5.6, (-4, -12, 3.5))
elif kind == 'outils':
    textured(leather_m, lb, WEB + 'grain.png', 11, as_bump=0.12); ground(leather_m)
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name not in ('C_0', 'F_0', 'E_0', 'T_0'): pass
    root.location = (0, 0, -5)                                 # the watch itself stays out of this plate
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.parent is not None and o.name.split('_')[0] in looks.get('__', []): pass
    for n in list(bpy.data.objects.keys()):
        o = bpy.data.objects[n]
        if o.type == 'MESH' and (o.parent is not None and o.users_collection and not o.name.endswith('_copy')) and o.name not in ('ground',):
            if o.name.split('_')[0] in ('back', 'balance', 'bridges', 'C', 'cannon', 'case', 'cock', 'cover', 'crown', 'crystal', 'dial', 'drum', 'E', 'F', 'fork', 'hair', 'hour', 'hourW', 'index', 'keyless', 'mainspring', 'min', 'minW', 'plate', 'pusher', 'ratchet', 'sec', 'stem', 'strap', 'T', 'bezel'):
                o.hide_render = True
    for (c, x, y) in ((0xd9bd86, -34, -4), (0x2b52d6, -20, 6), (0x8a5a3a, -6, -8), (0xd9dce1, 8, 2)):
        sd = screwdriver(c, steel_m); sd.location = mm(x, y, 2.6); sd.rotation_euler = (0, 0, -math.pi / 2)
    tw = tweezers(steel_m); tw.location = mm(26, 28, 1.4); tw.rotation_euler = (math.pi / 2, 0, 0.42)
    lp = loupe(glass_m); lp.location = mm(52, -30, 0)
    tray_m, _ = newmat('tray', 0xbfc3c8, 0.42, 1.0)
    lathe('tray', [(0, 0), (20, 0), (22, 3.5), (21, 3.5), (19.2, 1), (0, 1)], tray_m, mm(-52, 42, 0))
    for i, (src, x, y) in enumerate((('C_0', -7, 4), ('E_0', 6, -5), ('T_0', 4, 8))):
        g = copy_of(src); g.hide_render = False; g.scale = (0.001,) * 3; g.rotation_euler = (math.pi / 2, 0, i * 0.7); g.location = mm(-52 + x, 42 + y, 1.05 + i * 0.35)
    for x, y in ((-10, -8), (-3, -12), (10, -11), (12, 2)): cylz('screw', 0.9, 0.5, MAT['blued'], mm(-52 + x, 42 + y, 1.25), segs=24)
    for x, y in ((-12, 2), (-6, -2)): cylz('jewel', 0.8, 0.4, MAT['ruby'], mm(-52 + x, 42 + y, 1.2), segs=24)
    aim_sun((-2.0, -0.4, 0.7)); sun_d.energy = 3.4; fill.location = mm(80, -100, 100); fill_d.energy = 3
    fill.rotation_euler = (Vector((0, 0, 0)) - fill.location).to_track_quat('-Z', 'Y').to_euler()
    shoot((0, -26, 205), (0, 2, 0), 26, 8.0, (0, 0, 2))

w = bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True
cy = scn.cycles; cy.device = 'CPU'; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02; cy.use_denoising = True
cy.max_bounces = 10; cy.transmission_bounces = 10; cy.glossy_bounces = 6; cy.caustics_reflective = cy.caustics_refractive = False
scn.view_settings.view_transform = 'AgX'
try: scn.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
r = scn.render; r.engine = 'CYCLES'; r.film_transparent = False; r.resolution_x, r.resolution_y = RW, RH; r.resolution_percentage = 100
r.image_settings.color_mode = 'RGB'; r.filepath = OUT; cy.samples = SPP
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.02, 0.018, 0.016, 1)
bpy.ops.render.render(write_still=True)
print('DONE', OUT)
