"""Builds the KDN 3D body files used by src/js/49c-body3d.js.

The bodies come from Anny (https://github.com/naver/anny, Apache-2.0 code, CC0 MakeHuman shapes):
a measured human body model whose shape follows weight, muscle and height.

Run (once, on a computer; the app only reads the output):
    python -m venv v && v/bin/pip install anny pillow
    v/bin/python tools/body3d/make_body3d.py
Output in assets/body3d/:
    body-m.bin, body-f.bin   mesh + shape deltas (Int16), read by the app
    body3d.json              layout of the .bin files, keypoints, arm/hair masks
    skin-m.webp, skin-f.webp the KDN model's skin, hair and gym clothes painted in the mesh's UV space

How the app makes a body for a given weight and height (all on the phone, nothing is sent anywhere):
  shape(w, mu, h) = bilinear mix of 9 exact Anny bodies on the grid weight w x muscle mu in {0, .5, 1}
                    + height delta (h below or above .5).
  Tested against Anny itself: under 1 mm average difference, body mass within 0.5%.
  The weight in kg is the body's own volume x 1000 kg/m3, so the body on screen has the volume
  a person of that weight and height has.
"""
import json, math, os, sys
import numpy as np, torch, anny
from PIL import Image, ImageDraw, ImageFont, ImageFilter

torch.set_grad_enabled(False)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'assets', 'body3d')
os.makedirs(OUT, exist_ok=True)

M = anny.Anny().to(dtype=torch.float32)
F = M.faces.numpy().astype(np.int64)
NV = M.template_vertices.shape[0]
ARM = 28            # degrees the arms come down from Anny's rest pose: about 18 degrees away from the body
ARM_OUT, ARM_IN = 14, 40
GENDERS = {'m': 0.0, 'f': 1.0}  # Anny: 0 = man, 1 = woman
TEX = 1024

def rot_y(deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a); R = torch.eye(4)
    R[0, 0] = c; R[0, 2] = s; R[2, 0] = -s; R[2, 2] = c
    return R

def verts(g, w, mu, h, arm=ARM):
    P = {'gender': g, 'age': 0.5, 'muscle': mu, 'weight': w, 'height': h, 'proportions': 0.5}
    pose = {'upperarm01.L': rot_y(arm)[None], 'upperarm01.R': rot_y(-arm)[None]}
    return M(phenotype_kwargs=P, pose_parameters=pose)['vertices'][0].numpy().astype(np.float64)

def to_three(V):  # Anny: z up, front -y  ->  three.js: y up, front +z
    return np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)

# ---------- split vertices at UV seams ----------
UV = M.texture_coordinates.numpy()
FUV = M.face_texture_coordinate_indices.numpy().astype(np.int64)
pairs = {}
smap, suv, sf = [], [], np.zeros_like(F)
for f in range(F.shape[0]):
    for k in range(3):
        key = (int(F[f, k]), int(FUV[f, k]))
        if key not in pairs:
            pairs[key] = len(smap); smap.append(key[0]); suv.append(UV[key[1]])
        sf[f, k] = pairs[key]
smap = np.array(smap, np.int64); suv = np.array(suv, np.float64)
NS = len(smap)
print('vertices', NV, 'split', NS, 'faces', F.shape[0])

# ---------- per-vertex masks ----------
bi = M.vertex_bone_indices.numpy(); bw = M.vertex_bone_weights.numpy(); L = M.bone_labels
def bone_w(names):
    ids = [L.index(n) for n in names if n in L]; out = np.zeros(NV)
    for i in ids: out += (bw * (bi == i)).sum(1)
    return out
arm_w = bone_w([n for n in L if any(t in n for t in ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal', 'shoulder01'))])
head_w = bone_w(['head'] + [n for n in L if n.startswith('neck')])

kp_raw = torch.load(os.path.join(os.path.dirname(anny.__file__), 'data', 'keypoints', 'coco.pth'), weights_only=True)
bmi_idx = M.base_mesh_vertex_indices.numpy()
KP = {}
for name, wts in kp_raw.items():
    wv = wts[bmi_idx].numpy().astype(np.float64)
    top = np.argsort(-wv)[:12]; s = wv[top].sum()
    KP[name] = [[int(i), round(float(wv[i] / s), 4)] for i in top if wv[i] > 0]
def kp(V, name): return sum(V[i] * w for i, w in KP[name])

# ---------- segmentation (UV space) ----------
SEGY = os.path.join(os.path.dirname(anny.__file__), 'data', 'segmentation')
import yaml
seg_cols = yaml.safe_load(open(os.path.join(SEGY, 'body_parts_segmentation.yaml')))['colors']
seg_img = np.array(Image.open(os.path.join(SEGY, 'body_parts_segmentation.png')).convert('RGB')).astype(np.int32)

def raster_uv(attrs):
    """Rasterise every triangle in UV space; returns per-texel barycentric-interpolated attributes and a coverage mask."""
    attrs = attrs[smap]; T = TEX; out = np.zeros((T, T, attrs.shape[1])); cov = np.zeros((T, T), bool)
    px = suv[:, 0] * T; py = (1 - suv[:, 1]) * T
    for f in range(sf.shape[0]):
        a, b, c = sf[f]; xs = np.array([px[a], px[b], px[c]]); ys = np.array([py[a], py[b], py[c]])
        x0, x1 = int(max(0, np.floor(xs.min()))), int(min(T - 1, np.ceil(xs.max()))); y0, y1 = int(max(0, np.floor(ys.min()))), int(min(T - 1, np.ceil(ys.max())))
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-12: continue
        l1 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d
        l2 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d
        l3 = 1 - l1 - l2; e = -0.02
        msk = (l1 >= e) & (l2 >= e) & (l3 >= e)
        if not msk.any(): continue
        val = l1[..., None] * attrs[a] + l2[..., None] * attrs[b] + l3[..., None] * attrs[c]
        sub = out[y0:y1 + 1, x0:x1 + 1]; sub[msk] = val[msk]; cov[y0:y1 + 1, x0:x1 + 1] |= msk
    return out, cov

def vnormals(V):
    n = np.zeros_like(V); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for k in range(3): np.add.at(n, F[:, k], fn)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)

def smooth_noise(T, scale, seed):
    r = np.random.RandomState(seed); a = r.rand(T // scale + 2, T // scale + 2)
    return np.array(Image.fromarray((a * 255).astype(np.uint8)).resize((T, T), Image.BICUBIC)).astype(np.float64) / 255

def paint(gk, V):
    """The KDN model's look: skin, curly dark hair, eyes, brows, lips, navy KDN T-shirt, black track pants, white shoes."""
    female = gk == 'f'
    N = vnormals(V)
    sh_l, sh_r = kp(V, 'left_shoulder'), kp(V, 'right_shoulder'); hip_l, hip_r = kp(V, 'left_hip'), kp(V, 'right_hip')
    el_l, el_r = kp(V, 'left_elbow'), kp(V, 'right_elbow'); an_l = kp(V, 'left_ankle'); kn_l = kp(V, 'left_knee')
    ey_l, ey_r = kp(V, 'left_eye'), kp(V, 'right_eye'); ear_l, ear_r = kp(V, 'left_ear'), kp(V, 'right_ear'); nose = kp(V, 'nose')
    sh_z = (sh_l[2] + sh_r[2]) / 2; hip_z = (hip_l[2] + hip_r[2]) / 2; an_z = an_l[2]; kn_z = kn_l[2]
    eye_z = (ey_l[2] + ey_r[2]) / 2; hc = (ear_l + ear_r) / 2
    # how far down each arm a point is (0 shoulder .. 1 elbow), per vertex, by nearest arm
    def along(P, a, b):
        ab = b - a; return ((P - a) @ ab) / (ab @ ab)
    t_arm = np.where(V[:, 0] > 0, along(V, sh_l if sh_l[0] > 0 else sh_r, el_l if el_l[0] > 0 else el_r),
                     along(V, sh_r if sh_r[0] < 0 else sh_l, el_r if el_r[0] < 0 else el_l))
    attrs = np.concatenate([V, N, arm_w[:, None], head_w[:, None], t_arm[:, None]], 1)
    A, cov = raster_uv(attrs)
    P = A[..., 0:3]; Nn = A[..., 3:6]; aw = A[..., 6]; hw = A[..., 7]; ta = A[..., 8]
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    T = TEX
    def region(name):
        c = np.array(seg_cols[name]); return (np.abs(seg_img - c).sum(-1) < 30)
    feet = region('foot.L') | region('foot.R'); hands = region('hand.L') | region('hand.R')
    eye_f = region('eye_front.L') | region('eye_front.R'); eye_o = region('eye_back.L') | region('eye_back.R') | region('eye_cavity.L') | region('eye_cavity.R')
    mouth = region('mouth_cavity') | region('tongue'); head = region('head')
    nz = smooth_noise(T, 8, 1); nz2 = smooth_noise(T, 2, 2)
    skin = np.array([181, 124, 88.]) if not female else np.array([192, 136, 101.])
    img = np.zeros((T, T, 3)) + skin
    img *= (0.94 + 0.1 * nz)[..., None]
    # lips: small ellipse under the nose on the front of the face
    mouth_z = nose[2] - (0.035 if not female else 0.032)
    lip = head & (y < nose[1] + 0.03) & (((x / 0.024) ** 2 + ((z - mouth_z) / 0.0085) ** 2) < 1)
    img[lip] = img[lip] * 0.62 + np.array([150, 70, 70.]) * 0.38
    img[mouth] = [70, 25, 28]
    # eyebrows
    for e in (ey_l, ey_r):
        dx = x - e[0]; bz = e[2] + 0.024 + 0.006 * np.cos(np.clip(dx / 0.03, -1.5, 1.5)) - 0.004
        br = head & (y < e[1] + 0.02) & (np.abs(dx) < 0.026) & (np.abs(z - bz) < (0.0042 if not female else 0.0032) * (1 - (dx / 0.03) ** 2))
        img[br] = [38, 26, 20]
    # eyes: white, brown iris, black pupil
    img[eye_o] = [30, 22, 20]
    for e in (ey_l, ey_r):
        side = (x > 0) if e[0] > 0 else (x < 0)
        m = eye_f & side
        if not m.any(): continue
        ys = np.where(m, y, 9); i = np.unravel_index(np.argmin(ys), ys.shape); c = P[i]
        d = np.sqrt((x - c[0]) ** 2 + (z - c[2]) ** 2)
        img[m] = [236, 232, 226]; img[m & (d < 0.0058)] = [92, 58, 36]; img[m & (d < 0.0026)] = [12, 10, 10]
        img[m & (np.abs(x - c[0] - 0.0018) < 0.0012) & (np.abs(z - c[2] - 0.0018) < 0.0012)] = [255, 255, 255]
    # hair: line round the head, high at the forehead, low at the nape
    th = np.arctan2(x - hc[0], -(y - hc[1]))
    hl = hc[2] + np.interp(np.abs(th), [0, .9, 1.45, 1.75, np.pi], [0.07, 0.05, 0.045, 0.0, -0.055])
    hair = head & (z > hl) & ~eye_f & ~eye_o & ~mouth
    hc_col = np.array([28, 20, 16.]) if not female else np.array([34, 22, 16.])
    curl = 0.75 + 0.5 * nz2
    img[hair] = hc_col * curl[hair][:, None]
    # clothes
    torso = ~head & ~hands & ~feet & ~mouth & ~eye_f & ~eye_o
    navy = np.array([24, 32, 58.]); black = np.array([22, 22, 26.]); gold = np.array([212, 172, 88.])
    # neck: everything round the neck above the collar stays skin; the collar dips a little at the front
    nk = (ear_l + ear_r) / 2; rn = np.sqrt((x - nk[0]) ** 2 + ((y - nk[1] + 0.012) / 1.1) ** 2)
    collar_z = sh_z + 0.05 - (0.035 if not female else 0.05) * np.exp(-(x ** 2) / 0.0045) * np.clip((nk[1] - 0.01 - y) / 0.03, 0, 1)
    neck_line = np.where(rn < 0.11, collar_z, sh_z + 0.2)
    sleeve = 0.55 if not female else 0.45
    shirt_bottom = hip_z + (0.0 if not female else 0.03)
    shirt = torso & (z < neck_line) & (z > shirt_bottom) & ((aw < 0.5) | (ta < sleeve))
    img[shirt] = navy * (0.9 + 0.2 * nz[shirt])[:, None]
    # sleeve and neck rib in gold
    rib = shirt & (((aw > 0.5) & (ta > sleeve - 0.06)) | (z > neck_line - 0.008))
    img[rib] = gold * 0.85
    pants_top = hip_z + 0.05 if not female else hip_z + 0.06
    pants = torso & (aw < 0.5) & (z <= pants_top) & (z > an_z + 0.02) & ~shirt
    img[pants] = black * (0.9 + 0.2 * nz[pants])[:, None]
    band = pants & (z > pants_top - 0.025); img[band] = [40, 40, 46]
    stripe = pants & (Nn[..., 0] * np.sign(x) > 0.975) & (z < pants_top - 0.03)   # thin gold stripe down the outer leg
    img[stripe] = gold * 0.9
    shoe = (feet | (torso & (z <= an_z + 0.02) & (aw < 0.5)))
    img[shoe] = [238, 238, 240]; img[shoe & (z < 0.018 + V[:, 2].min())] = [40, 40, 44]
    img[shoe & (z > an_z - 0.005) & (z < an_z + 0.02)] = [212, 172, 88]
    # KDN logo on the left chest
    lx, lz = abs(sh_l[0]) * (0.45 if not female else 0.36), sh_z - (0.085 if not female else 0.075)
    logo = Image.new('L', (400, 200), 0); dr = ImageDraw.Draw(logo)
    try: fnt = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 150)
    except Exception: fnt = ImageFont.load_default()
    dr.text((200, 100), 'KDN', font=fnt, fill=255, anchor='mm'); la = np.array(logo).astype(np.float64) / 255
    lw = 0.07 if not female else 0.055; u = ((x - lx) / lw * 0.5 + 0.5) * 399; v = ((lz - z) / (lw / 2) * 0.5 + 0.5) * 199
    inl = shirt & (Nn[..., 1] < -0.5) & (u >= 0) & (u < 399) & (v >= 0) & (v < 199)
    a = np.zeros((T, T)); a[inl] = la[v[inl].astype(int), (399 - u[inl]).astype(int) if False else u[inl].astype(int)]
    img = img * (1 - a[..., None]) + gold * a[..., None]
    img = np.clip(img, 0, 255).astype(np.uint8)
    # grow the colours past the UV island edges so no seams show
    im = Image.fromarray(img); m = Image.fromarray((cov * 255).astype(np.uint8))
    for _ in range(6):
        blur = im.filter(ImageFilter.MaxFilter(3)); mm = m.filter(ImageFilter.MaxFilter(3))
        im = Image.composite(im, blur, m); m = mm
    return im, (hair, cov)

def vertex_hair(gk, V):
    hc = (kp(V, 'left_ear') + kp(V, 'right_ear')) / 2
    th = np.arctan2(V[:, 0] - hc[0], -(V[:, 1] - hc[1]))
    hl = hc[2] + np.interp(np.abs(th), [0, .9, 1.45, 1.75, np.pi], [0.07, 0.05, 0.045, 0.0, -0.055])
    d = V[:, 2] - hl
    return np.clip(d / 0.025, 0, 1) * (head_w > 0.5)

meta = {'nv': NV, 'ns': NS, 'nf': int(F.shape[0]), 'grid': [0, 0.5, 1], 'density': 1000,
        'order': ['base(.5,.5)', 'd(0,0)', 'd(.5,0)', 'd(1,0)', 'd(0,.5)', 'd(1,.5)', 'd(0,1)', 'd(.5,1)', 'd(1,1)', 'h0', 'h1', 'armOut', 'armIn'],
        'posScale': 20000, 'deltaScale': 40000, 'arm': [ARM_OUT, ARM, ARM_IN], 'kp': KP, 'g': {}}
for gk, g in GENDERS.items():
    G = {}
    for w in (0, .5, 1):
        for mu in (0, .5, 1): G[(w, mu)] = verts(g, w, mu, .5)
    base = G[(.5, .5)]
    D = [G[(0, 0)], G[(.5, 0)], G[(1, 0)], G[(0, .5)], G[(1, .5)], G[(0, 1)], G[(.5, 1)], G[(1, 1)],
         verts(g, .5, .5, 0), verts(g, .5, .5, 1), verts(g, .5, .5, .5, ARM_OUT), verts(g, .5, .5, .5, ARM_IN)]
    D = [to_three(d) - to_three(base) for d in D]
    mx = max(np.abs(d).max() for d in D); assert mx * meta['deltaScale'] < 32767, mx
    b3 = to_three(base); assert np.abs(b3).max() * meta['posScale'] < 32767
    hair = vertex_hair(gk, base)
    parts = [np.round(b3 * meta['posScale']).astype('<i2').ravel()]
    parts += [np.round(d * meta['deltaScale']).astype('<i2').ravel() for d in D]
    blob = b''.join(p.tobytes() for p in parts)
    blob += np.round(suv * 65535).astype('<u2').ravel().tobytes()
    blob += smap.astype('<u2').tobytes()
    blob += sf.astype('<u2').ravel().tobytes()
    blob += np.round(hair * 255).astype('u1').tobytes()
    blob += np.round(np.clip(arm_w, 0, 1) * 255).astype('u1').tobytes()
    open(os.path.join(OUT, 'body-%s.bin' % gk), 'wb').write(blob)
    # the KDN model's skin is painted on the average body (weight .5, muscle 0)
    im, _ = paint(gk, G[(.5, 0)])
    im.save(os.path.join(OUT, 'skin-%s.webp' % gk), quality=88, method=6)
    meta['g'][gk] = {'bytes': len(blob)}
    print(gk, 'bin', len(blob), 'max delta', round(mx, 3))
json.dump(meta, open(os.path.join(OUT, 'body3d.json'), 'w'), separators=(',', ':'))
print('done')
