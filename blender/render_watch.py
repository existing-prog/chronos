# CHRONOS — product, macro and gallery shots of the models exported by tools/export_watch.py, Cycles.
# usage: python3 blender/render_watch.py JOBS.json [SCALE] [SAMPLES] [NAME,NAME...]
# job: {ref, out, w, h, pose, target | aim, dist, fov, offset?, fstop? (none = everything sharp), hide?, hideMat?, light?}
import bpy, json, math, sys, os
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import watch_lib as wl
from mathutils import Vector

jobs = json.load(open(sys.argv[1])); K = float(sys.argv[2]) if len(sys.argv) > 2 else 1; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 0
only = sys.argv[4].split(',') if len(sys.argv) > 4 else None
OUT = wl.HERE / 'renders'; OUT.mkdir(exist_ok=True)
for j in jobs:
    if only and j['out'] not in only: continue
    dst = OUT / (j['out'] + '.png')
    if os.environ.get('SKIP') and dst.exists(): continue
    wl.reset(); w = wl.Watch(j['ref']); scn = bpy.context.scene
    w.hide(j.get('hide', [])); w.hide_mat(j.get('hideMat', []))
    w.pose(*j['pose'])
    bpy.context.view_layer.update()
    x, y, z = j.get('target', (0, 0, 0)); fp = w.centre(j['aim']) if 'aim' in j else w.root.matrix_world @ Vector((x, -z, y))
    cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); scn.collection.objects.link(cam); scn.camera = cam
    cam.rotation_euler = (math.pi / 2, 0, 0); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.clip_start = 0.005
    dx, dy = j.get('offset', (0, 0)); cam.location = fp + Vector((dx, -j['dist'], dy)) * 0.001
    cd.lens = 12 / math.tan(math.radians(j['fov']) / 2)
    if j.get('fstop'): cd.dof.use_dof = True; cd.dof.focus_distance = j['dist'] * 0.001; cd.dof.aperture_fstop = j['fstop']
    # studio: big soft key on the left, warm strip on the right edge, overhead bank, dim front card
    G = j.get('light', {}); F = -1 if G.get('mirror') else 1
    wl.area('key', (0.16, 0.22), wl.three_pos(-170 * F, 70, 90), 1.45 * G.get('key', 1))
    wl.area('strip', (0.03, 0.26), wl.three_pos(150 * F, 20, 20), 1.0 * G.get('strip', 1), (1, 0.9, 0.78))
    wl.area('top', (0.24, 0.07), wl.three_pos(10, 170, 60), 0.85 * G.get('top', 1), (0.95, 0.97, 1))
    wl.area('low', (0.2, 0.03), wl.three_pos(0, -150, 70), 0.35 * G.get('low', 1), (1, 0.86, 0.7))
    wl.area('card', (0.1, 0.16), wl.three_pos(105 * F, 60, 230), 0.35 * G.get('card', 1), (0.94, 0.96, 1))
    wl.world((0.012, 0.011, 0.010)); wl.cycles(SPP or j.get('samples', 72), transparent=True)
    r = scn.render; r.resolution_x, r.resolution_y = round(j['w'] * K), round(j['h'] * K); r.filepath = str(dst)
    scn.view_settings.exposure = j.get('exposure', 0)
    bpy.ops.render.render(write_still=True); print('DONE', j['out'], flush=True)
