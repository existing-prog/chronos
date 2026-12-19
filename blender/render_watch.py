# CHRONOS — product and macro shots of the site's own watch (GLB exported from the page), Cycles.
# usage: python3 blender/render_watch.py JOBS.json   (list of {ref, mode, out, w, h, samples})
# Needs Blender as a Python module (pip install bpy) or: blender -b -P render_watch.py -- JOBS.json
import bpy, json, math, sys, os
from pathlib import Path
from mathutils import Matrix, Vector, Euler

HERE = Path(__file__).resolve().parent
WEB = str(HERE / 'assets') + '/'
jobs = json.load(open(sys.argv[1]))
looks = json.load(open(WEB + 'looks.json'))

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=WEB + 'watch.glb')
top = [o for o in bpy.data.objects if o.parent is None][0]
# three.js units are millimetres: a root at 1/1000 gives real metres for the lens and the depth of field
root = bpy.data.objects.new('root', None); scn.collection.objects.link(root)
top.parent = root; root.scale = (0.001,) * 3

def srgb(c):
    c = [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255] if isinstance(c, int) else c
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]
def hexc(h): h = h.lstrip('#'); return int(h, 16)
def bsdf(m): return next(n for n in m.node_tree.nodes if n.bl_idname == 'ShaderNodeBsdfPrincipled')
def setp(m, **kw):
    b = bsdf(m)
    for k, v in kw.items():
        if k in b.inputs: b.inputs[k].default_value = v
    if not b.inputs['Alpha'].is_linked: b.inputs['Alpha'].default_value = 1.0
    return b
def unlink_alpha(m):
    b = bsdf(m)
    for l in list(m.node_tree.links):
        if l.to_socket == b.inputs['Alpha']: m.node_tree.links.remove(l)
    b.inputs['Alpha'].default_value = 1.0

MAT = bpy.data.materials
for m in MAT:
    if m.node_tree: unlink_alpha(m)
fixed = {
    'steel': dict(c=0xd6d9dd, r=0.2), 'polish': dict(c=0xe3e5e8, r=0.05), 'gold': dict(c=0xd9bd86, r=0.15),
    'brass': dict(c=0xd7a55c, r=0.26), 'drum': dict(c=0xb98b4a, r=0.34), 'drumIn': dict(c=0xb98b4a, r=0.34),
    'blued': dict(c=0x2b52d6, r=0.16), 'spring': dict(c=0xaebcd8, r=0.25), 'Material_20': dict(c=0x8f98a6, r=0.25), 'mainspring': dict(c=0x8f98a6, r=0.25),
    'dark': dict(c=0x0b0d14, r=0.5, met=0.0), 'cock': dict(c=0xe3e5e8, r=0.06), 'bridgesBev': dict(c=0xe3e5e8, r=0.06),
}
for name, p in fixed.items():
    if MAT.get(name): setp(MAT[name], **{'Base Color': srgb(p['c']), 'Metallic': p.get('met', 1.0), 'Roughness': p['r']})
setp(MAT['ruby'], **{'Base Color': srgb(0xc4122f), 'Metallic': 0.0, 'Roughness': 0.02, 'Transmission Weight': 1.0, 'IOR': 1.76})
for g in ('crystal', 'backGlass'):
    setp(MAT[g], **{'Base Color': (1, 1, 1, 1), 'Metallic': 0.0, 'Roughness': 0.0, 'Transmission Weight': 1.0, 'IOR': 1.77})
setp(MAT['plate'], **{'Metallic': 1.0, 'Roughness': 0.34})
setp(MAT['bridges'], **{'Metallic': 1.0, 'Roughness': 0.24})
for o in bpy.data.objects:            # thin glass edge rings and the engraving are web-only helpers
    if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name in ('crystalEdge', 'backEdge', 'engr'):
        o.hide_render = True

dial = MAT['dial']; dnodes = dial.node_tree.nodes; db = bsdf(dial)
dimg = next(n for n in dnodes if n.bl_idname == 'ShaderNodeTexImage')
setp(dial, **{'Metallic': 0.25, 'Roughness': 0.34, 'Coat Weight': 0.35, 'Coat Roughness': 0.06})
skel = dnodes.new('ShaderNodeTexImage'); skel.image = bpy.data.images.load(WEB + 'skeleton_flip.png'); skel.image.colorspace_settings.name = 'Non-Color'
uvn = next((n for n in dnodes if n.bl_idname == 'ShaderNodeUVMap'), None) or dnodes.new('ShaderNodeUVMap')
dial.node_tree.links.new(uvn.outputs['UV'], skel.inputs['Vector']); dial.node_tree.links.new(uvn.outputs['UV'], dimg.inputs['Vector'])
old_strap = MAT['strap']
strap = bpy.data.materials.new('leather'); strap.use_nodes = True; sb = bsdf(strap)
for o in bpy.data.objects:
    if o.type == 'MESH':
        for i, m in enumerate(o.data.materials):
            if m == old_strap: o.data.materials[i] = strap
        if old_strap.name in [m.name for m in o.data.materials if m] or strap in list(o.data.materials):
            me = o.data
            if hasattr(me, 'has_custom_normals') and me.has_custom_normals:
                try: me.normals_split_custom_set([])
                except Exception: pass
            for attr in ('custom_normal',):
                if attr in me.attributes: me.attributes.remove(me.attributes[attr])
            import bmesh as _bm
            bm = _bm.new(); bm.from_mesh(me); _bm.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
            for pg in me.polygons: pg.use_smooth = True
            print('STRAP', o.name, me.has_custom_normals if hasattr(me, 'has_custom_normals') else '?')
for l in list(strap.node_tree.links):
    if l.to_socket == sb.inputs['Base Color']: strap.node_tree.links.remove(l)
vo = strap.node_tree.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 1.6
bp = strap.node_tree.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.15; bp.inputs['Distance'].default_value = 0.00008
strap.node_tree.links.new(vo.outputs['Distance'], bp.inputs['Height']); strap.node_tree.links.new(bp.outputs['Normal'], sb.inputs['Normal'])

def objs(prefix): return [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith(prefix)]
def part_meshes(name):
    g = bpy.data.objects.get(name); out = []
    def walk(o):
        for ch in o.children:
            if ch.type == 'MESH': out.append(ch)
            walk(ch)
    if g: walk(g)
    return out

def apply_look(ref):
    L = looks[ref]
    mt = L['metal']; cer = mt.get('metal', 1) < 0.5
    for n in ('case', 'back', 'crown'):
        setp(MAT[n], **{'Base Color': srgb(0x0a0a0b if cer else mt['color']), 'Metallic': 0.0 if cer else 1.0, 'Roughness': 0.12 if cer else mt['rough'], 'Coat Weight': 1.0 if cer else 0.0})
    for n in ('bezel', 'crownPol'):
        setp(MAT[n], **{'Base Color': srgb(0x0a0a0b if cer else mt['color']), 'Metallic': 0.0 if cer else 1.0, 'Roughness': 0.06, 'Coat Weight': 1.0 if cer else 0.0})
    h = L['hands']; dark_hands = h < 0x303030
    setp(MAT['hands'], **{'Base Color': srgb(h), 'Metallic': 0.5 if dark_hands else 1.0, 'Roughness': 0.3 if dark_hands else 0.14})
    setp(strap, **{'Base Color': [x * 0.5 for x in srgb(L['strap'])[:3]] + [1], 'Roughness': 0.85 if L['rubber'] else 0.72, 'Specular IOR Level': 0.06, 'Sheen Weight': 0.0, 'Coat Weight': 0.0, 'Emission Strength': 0.0, 'Metallic': 0.0})
    dimg.image = bpy.data.images.load(WEB + f'dial_{ref}_flip.png', check_existing=True)
    for l in list(dial.node_tree.links):
        if l.to_socket == db.inputs['Alpha']: dial.node_tree.links.remove(l)
    if L['skeleton']: dial.node_tree.links.new(skel.outputs['Color'], db.inputs['Alpha'])
    MAT['dialSide'] and setp(MAT['dialSide'], **{'Base Color': srgb(L['dial']['side']), 'Metallic': 0.5, 'Roughness': 0.35})
    for o in objs('pusher_'): o.hide_render = not L['chrono']
    for o in objs('index_'): o.hide_render = L['noIdx']
    for o in part_meshes('sec'): o.hide_render = L['noSec']
    for n in ('plate_disc', 'dial_side'):
        o = bpy.data.objects.get(n)
        if o: o.hide_render = L['skeleton']

# three.js space -> Blender space: (x, y, z) -> (x, -z, y)
C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
def three_rot(x, y, z):   # three.js Euler order 'XYZ' = Rx * Ry * Rz
    return Matrix.Rotation(x, 3, 'X') @ Matrix.Rotation(y, 3, 'Y') @ Matrix.Rotation(z, 3, 'Z')
def pose(rx, ry, rz):
    M = C @ three_rot(rx, ry, rz) @ C.inverted()
    root.matrix_world = (M.to_4x4() @ Matrix.Diagonal((0.001, 0.001, 0.001, 1)))
def three_pos(x, y, z): return Vector((x, -z, y)) * 0.001

cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); scn.collection.objects.link(cam); scn.camera = cam
cam.rotation_euler = (math.pi / 2, 0, 0); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.clip_start = 0.005

def area(name, size, pos, power, color=(1, 0.95, 0.88)):
    ld = bpy.data.lights.new(name, 'AREA'); ld.shape = 'RECTANGLE'; ld.size, ld.size_y = size; ld.energy = power; ld.color = color
    ob = bpy.data.objects.new(name, ld); scn.collection.objects.link(ob); ob.location = pos
    ob.rotation_euler = (Vector((0, 0, 0)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return ob
# side key from the left, cool rim behind right, a long strip overhead for the case and bezel
area('key', (0.12, 0.08), three_pos(-110, 60, 70), 1.9)
area('rim', (0.03, 0.16), three_pos(95, -10, -70), 2.0, (0.93, 0.95, 1))
area('top', (0.16, 0.025), three_pos(10, 120, 40), 0.9, (1, 1, 1))
area('fill', (0.15, 0.15), three_pos(80, -40, 150), 0.25, (0.9, 0.93, 1))
w = bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.012, 0.011, 0.010, 1)

r = scn.render; r.engine = 'CYCLES'; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
cy = scn.cycles; cy.device = 'CPU'; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02; cy.use_denoising = True
cy.max_bounces = 10; cy.transmission_bounces = 10; cy.glossy_bounces = 6; cy.transparent_max_bounces = 16; cy.caustics_reflective = cy.caustics_refractive = False
scn.view_settings.view_transform = 'AgX'
try: scn.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass

hidden = []
for j in jobs:
    apply_look(j['ref'])
    for o in hidden: o.hide_render = False
    hidden = [o for n in j.get('hide', []) for o in part_meshes(n) if not o.hide_render]
    hidden += [o for o in bpy.data.objects if o.type == 'MESH' and not o.hide_render and o.data.materials and o.data.materials[0]
               and o.data.materials[0].name in j.get('hideMat', [])]      # e.g. the sapphire of the case back
    for o in hidden: o.hide_render = True
    macro = j['mode'] == 'macro'
    if j['mode'] == 'shot':
        # gallery close-ups: pose the watch, aim at a point given in the watch's own
        # (three.js) coordinates, from `dist` mm away, shifted by `offset` in the frame
        pose(*j['pose'])
        if 'aim' in j:          # aim at the centre of a named part (its bounding box, after the pose)
            bpy.context.view_layer.update()
            pts = [o.matrix_world @ Vector(c) for o in part_meshes(j['aim']) for c in o.bound_box]
            fp = sum(pts, Vector()) / len(pts)
        else:
            x, y, z = j['target']; fp = root.matrix_world @ Vector((x, -z, y))
        dx, dy = j.get('offset', (0, 0))
        cam.location = fp + Vector((dx, -j['dist'], dy)) * 0.001
        cd.lens = 12 / math.tan(math.radians(j['fov']) / 2)
        cd.dof.use_dof = True; cd.dof.focus_distance = j['dist'] * 0.001; cd.dof.aperture_fstop = j.get('fstop', 4.0)
        r.resolution_x, r.resolution_y = j['w'], j['h']; r.resolution_percentage = 100; cy.samples = j.get('samples', 96)
        r.filepath = j['out']
        bpy.ops.render.render(write_still=True)
        print('DONE', j['out'], flush=True)
        continue
    if macro: pose(0.42, -0.72, 0.12); cam.location = three_pos(7, -4, 84); fov = 15
    else: pose(0.16, -0.5, 0.06); cam.location = three_pos(-4, 3, 236); fov = 22
    cd.lens = 12 / math.tan(math.radians(fov) / 2)
    cd.dof.use_dof = macro
    if macro:
        fp = root.matrix_world @ Vector((8, -1.6, -7))      # a point on the dial, lower right (three.js (8, -7, 1.6))
        cd.dof.focus_distance = (cam.location - fp).length
        cd.dof.aperture_fstop = 4.0
    r.resolution_x, r.resolution_y = j['w'], j['h']; r.resolution_percentage = 100; cy.samples = j.get('samples', 96)
    r.filepath = j['out']
    bpy.ops.render.render(write_still=True)
    print('DONE', j['out'], flush=True)
