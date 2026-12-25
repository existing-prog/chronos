# CHRONOS — loads one exported model into Blender and dresses it with Cycles materials.
# Shared by render_watch.py (models, macros, gallery), stills.py and ecrin.py.
import bpy, json, math
from pathlib import Path
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
A = HERE / 'assets'
looks = json.load(open(A / 'looks.json'))
# three.js space -> Blender space: (x, y, z) -> (x, -z, y)
AX = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))

def srgb(c):
    c = [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255] if isinstance(c, int) else c
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]
def bsdf(m): return next(n for n in m.node_tree.nodes if n.bl_idname == 'ShaderNodeBsdfPrincipled')

class Watch:
    """The imported model under `root` (scaled to metres). `flat` recreates every material from scratch."""
    def __init__(self, ref, parent=None):
        self.ref, self.L = ref, looks[ref]
        before = set(bpy.data.objects); matb = set(bpy.data.materials)
        bpy.ops.import_scene.gltf(filepath=str(A / 'models' / f'{ref}.glb'))
        self.objs = [o for o in bpy.data.objects if o not in before]
        self.root = bpy.data.objects.new('watch_root', None); bpy.context.scene.collection.objects.link(self.root)
        for o in self.objs:
            if o.parent is None: o.parent = self.root
        self.root.scale = (0.001,) * 3
        self.meshes = [o for o in self.objs if o.type == 'MESH']
        self.M = {m.name.split('.')[0]: m for m in bpy.data.materials if m not in matb}
        self.dress()
    # ----- materials -----
    def set(self, name, color=None, rough=None, metal=None, keep=False, **kw):
        m = self.M.get(name)
        if not m: return None
        nt = m.node_tree; b = bsdf(m)
        if not keep:
            for l in list(nt.links):
                if l.to_node == b: nt.links.remove(l)
        b.inputs['Alpha'].default_value = 1
        for l in list(nt.links):
            if l.to_socket == b.inputs['Alpha']: nt.links.remove(l)
        if color is not None: b.inputs['Base Color'].default_value = srgb(color)
        if rough is not None: b.inputs['Roughness'].default_value = rough
        if metal is not None: b.inputs['Metallic'].default_value = metal
        for k, v in kw.items(): b.inputs[k.replace('_', ' ')].default_value = v
        m.use_backface_culling = False
        return b
    def image(self, b, file, data=False, interp='Cubic'):
        nt = b.id_data; n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(str(A / file), check_existing=True); n.interpolation = interp
        if data: n.image.colorspace_settings.name = 'Non-Color'
        uv = nt.nodes.new('ShaderNodeUVMap'); nt.links.new(uv.outputs['UV'], n.inputs['Vector']); return n
    def bump(self, b, sock, strength, dist):
        nt = b.id_data; n = nt.nodes.new('ShaderNodeBump'); n.inputs['Strength'].default_value = strength; n.inputs['Distance'].default_value = dist
        nt.links.new(sock, n.inputs['Height']); nt.links.new(n.outputs['Normal'], b.inputs['Normal'])
    def brushed(self, b, axis, amount=0.6):
        nt = b.id_data; n = nt.nodes.new('ShaderNodeTangent'); n.direction_type = 'RADIAL'; n.axis = axis
        b.inputs['Anisotropic'].default_value = amount; nt.links.new(n.outputs['Tangent'], b.inputs['Tangent'])
    def sapphire(self, name):
        """Coated crystal: clear, with thin reflections, and it lets the lights reach the dial."""
        m = self.M.get(name)
        if not m: return
        nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new
        out, mix, tr, gl, fr, lp, mul = N('ShaderNodeOutputMaterial'), N('ShaderNodeMixShader'), N('ShaderNodeBsdfTransparent'), N('ShaderNodeBsdfGlossy'), N('ShaderNodeFresnel'), N('ShaderNodeLightPath'), N('ShaderNodeMath')
        gl.inputs['Roughness'].default_value = 0.0; fr.inputs['IOR'].default_value = 1.28; mul.operation = 'MULTIPLY'
        L = nt.links.new; L(fr.outputs[0], mul.inputs[0]); L(lp.outputs['Is Camera Ray'], mul.inputs[1]); L(mul.outputs[0], mix.inputs[0]); L(tr.outputs[0], mix.inputs[1]); L(gl.outputs[0], mix.inputs[2]); L(mix.outputs[0], out.inputs['Surface'])
    def dress(self):
        L, S = self.L, self.set
        mt = L['metal']; cer = mt.get('metal', 1) < 0.5; col = 0x08080a if cer else mt['color']
        body = dict(color=col, rough=0.24 if cer else mt['rough'], metal=0 if cer else 1); pol = dict(color=col, rough=0.05, metal=0 if cer else 1)
        if cer: body.update(Coat_Weight=0.4, Coat_Roughness=0.1); pol.update(Coat_Weight=1.0)
        for n in ('case', 'back', 'crown', 'v_body'): S(n, **body)
        for n in ('bezel', 'lugBevel', 'crownPol', 'buckle', 'v_pol'): S(n, **pol)
        S('steel', 0xd6d9dd, 0.2, 1); S('polish', 0xe3e5e8, 0.06, 1); S('gold', 0xd9b878, 0.14, 1); S('brass', 0xd3a052, 0.22, 1)
        S('drum', 0xc7974f, 0.26, 1); S('drumIn', 0xc7974f, 0.3, 1); S('blued', 0x2246a8, 0.14, 1); S('secHand', 0x2246a8, 0.14, 1); S('spring', 0xaebcd8, 0.2, 1); S('mainspring', 0x9aa3b0, 0.2, 1)
        S('dark', 0x0b0d14, 0.5, 0); S('cock', 0xe3e5e8, 0.07, 1); S('bridgesBev', 0xe3e5e8, 0.06, 1); 
        for n, f, c in (('signature', 'signature_flip.png', 0x17130e), ('engr', 'engraving_flip.png', 0x1c1c1e)):   # engraved, black-filled
            b = S(n, c, 0.6, 0)
            if b: b.id_data.links.new(self.image(b, f, True).outputs['Color'], b.inputs['Alpha'])
        S('ruby', 0xd01238, 0.02, 0, Transmission_Weight=0.75, IOR=1.76)
        for n in ('crystal', 'backGlass'): self.sapphire(n)
        S('plate', rough=0.26, metal=1, keep=True)
        b = S('bridges', rough=0.24, metal=1, keep=True)
        if b and L.get('bridge') is not None:                                   # dark-coated movement
            nt = b.id_data; src = next((l.from_socket for l in nt.links if l.to_socket == b.inputs['Base Color']), None)
            if src:
                mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1; mx.inputs[7].default_value = srgb(L['bridge'])
                nt.links.new(src, mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        h = L['hands']; dk = h < 0x303030; blue = h in (0x2b52d6, 0x2444a8)
        for n in ('hands', 'v_hand'): S(n, 0x2246a8 if blue else h, 0.32 if dk else 0.24, 0.4 if dk else 1)
        S('v_lume', 0xe9e4d2, 0.6, 0); S('v_accent', 0xc9531f if L.get('chrono') else 0xd9bd86, 0.3, 0.0 if L.get('chrono') else 1)
        S('v_moon', 0xdcbf86, 0.22, 1); S('v_gem', 0x12309a, 0.02, 0, Transmission_Weight=0.35, IOR=1.77, Coat_Weight=1)
        S('v_skel', L.get('bridge') or 0x2a2a2d, 0.34, 1); S('v_skelBev', mt['color'] if self.ref == 'N-01' else 0xd9bd86 if self.ref == 'N-03' else 0xc9ccd2, 0.07, 1); S('v_cage', 0xe2ae96, 0.08, 1)
        S('v_insert', 0x0a0a0c, 0.16, 0, Coat_Weight=1.0)
        b = S('v_tach', 0xe5d7b9, 0.45, 0)
        if b: b.id_data.links.new(self.image(b, 'tachymeter_flip.png', True).outputs['Color'], b.inputs['Alpha'])
        # dial
        D = L['dial']; st = D.get('style', 'sun'); S('dialSide', D['side'], 0.35, 0.5)
        b = S('dial', rough=0.34, metal=0.3)
        if b:
            nt = b.id_data; nt.links.new(self.image(b, f'dial_{self.ref}_flip.png').outputs['Color'], b.inputs['Base Color'])
            if st in ('sun', 'chrono'): b.inputs['Metallic'].default_value = 0.55; b.inputs['Roughness'].default_value = 0.36; self.brushed(b, 'Y', 0.8)
            if st in ('astro', 'chart'): b.inputs['Metallic'].default_value = 0.0; b.inputs['Roughness'].default_value = 0.3; b.inputs['Coat Weight'].default_value = 0.6; b.inputs['Coat Roughness'].default_value = 0.02
            if st == 'enamel': b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = 0.35; b.inputs['Coat Weight'].default_value = 0.7; b.inputs['Coat Roughness'].default_value = 0.03
            if st == 'guilloche': b.inputs['Metallic'].default_value = 0.85; b.inputs['Roughness'].default_value = 0.3; self.bump(b, self.image(b, 'relief_guilloche_flip.png', True).outputs['Color'], 0.9, 0.00009)
            if L.get('skeleton'): nt.links.new(self.image(b, 'skeleton_flip.png', True, 'Linear').outputs['Color'], b.inputs['Alpha'])
            else: b.inputs['Alpha'].default_value = 1
        # leather or rubber
        sc = srgb(L['strap']); rub = L.get('rubber')
        b = S('strap', rough=0.75 if rub else 0.55, metal=0, Specular_IOR_Level=0.1 if rub else 0.14)
        if b:
            nt = b.id_data; b.inputs['Base Color'].default_value = [x * 0.7 for x in sc[:3]] + [1]
            ve = nt.nodes.new('ShaderNodeVertexColor'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
            mx.inputs[7].default_value = b.inputs['Base Color'].default_value; nt.links.new(ve.outputs['Color'], mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
            if not rub: self.bump(b, self.image(b, 'leather_flip.png', True).outputs['Color'], 0.7, 0.00035)
        th = srgb(0xcdbb98); S('stitch', rough=0.9, metal=0, Specular_IOR_Level=0.06)
        if self.M.get('stitch'): bsdf(self.M['stitch']).inputs['Base Color'].default_value = [a * 1.35 + t * 0.06 for a, t in zip(sc[:3], th[:3])] + [1]
        for o in self.meshes:                                                   # web-only helpers
            n = o.data.materials[0].name.split('.')[0] if o.data.materials and o.data.materials[0] else ''
            if n in ('crystalEdge', 'backEdge'): o.hide_render = True
    # ----- parts and poses -----
    def part(self, name):
        out = []
        def walk(o):
            for c in o.children:
                if c.type == 'MESH': out.append(c)
                walk(c)
        for o in self.objs:
            if o.name.split('.')[0] == name: (out.append(o) if o.type == 'MESH' else walk(o))
        return out
    def hide(self, names):
        for n in names:
            for o in self.part(n): o.hide_render = True
    def hide_mat(self, names):
        for o in self.meshes:
            if o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in names: o.hide_render = True
    def pose(self, rx, ry, rz):
        """Rotation as three.js Euler XYZ (Rx * Ry * Rz)."""
        R = Matrix.Rotation(rx, 3, 'X') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rz, 3, 'Z')
        self.root.matrix_world = (AX @ R @ AX.inverted()).to_4x4() @ Matrix.Diagonal((0.001, 0.001, 0.001, 1))
    def centre(self, name):
        bpy.context.view_layer.update()
        pts = [o.matrix_world @ Vector(c) for o in self.part(name) for c in o.bound_box]; return sum(pts, Vector()) / len(pts)

def three_pos(x, y, z): return Vector((x, -z, y)) * 0.001
def area(name, size, pos, power, color=(1, 0.95, 0.88), aim=(0, 0, 0)):
    ld = bpy.data.lights.new(name, 'AREA'); ld.shape = 'RECTANGLE'; ld.size, ld.size_y = size; ld.energy = power; ld.color = color
    ob = bpy.data.objects.new(name, ld); bpy.context.scene.collection.objects.link(ob); ob.location = pos
    ob.rotation_euler = (Vector(aim) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return ob
def cycles(samples, transparent=False):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.film_transparent = transparent; r.resolution_percentage = 100
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    c = s.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.025; c.use_denoising = True
    c.max_bounces = 9; c.transmission_bounces = 9; c.glossy_bounces = 5; c.diffuse_bounces = 2; c.transparent_max_bounces = 16; c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception: pass
def world(rgb):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (*rgb, 1)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
