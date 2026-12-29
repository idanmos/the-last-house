# fight.py <folder with the BVH files> > src/people/bouts.js: the recorded movements of a fight, cut and packed from the CMU library
# (mocap.cs.cmu.edu: "may be copied, modified, or redistributed without permission"; BVH conversion by Bruce Hahne).
# Files needed: 02_05 02_08 02_09 77_16 90_18 113_24, from github.com/una-dinosauria/cmu-mocap, folder data.
# A frame is 44 signed bytes: ten directions of limbs / 127 (left arm 3, right arm 3, left leg 2, right leg 2), turns of hips, chest and
# head / 40 (rotation vectors), pitch of the toes / 80, the pelvis beside, above and behind the spot / 100 (1 = its height when standing).
# Frame of the person: x to the left, y up, z back, as in human.js.
import sys, base64, numpy as np
from bvh import read
CLIPS = { # file, first frame, the frame of the blow, last frame (30 a second), where the target is (degrees), step
    'cut':    ('02_08', 42, 57, 86, -50, 1),   # from right to left
    'back':   ('02_09', 49, 63, 92, 40, 1),    # back again, from left to right
    'great':  ('02_08', 264, 287, 322, -50, 1),  # out of a crouch, from below
    'thrust': ('02_05', 154, 171, 190, 12, 1),
    'throw':  ('113_24', 62, 89, 112, -20, 1),
    'ready':  ('02_05', 232, 239, 246, 12, 1),
    'fall':   ('90_18', 15, 30, 44, None, 1),  # the feet go from under him, on the back
    'sink':   ('77_16', 120, 70, 34, None, -2),  # a man who gets up, read backwards: to the knees, the hands, the face
    'rise':   ('77_16', 32, 70, 118, None, 2),
}
LIMBS = [('LeftArm', 'LeftForeArm'), ('LeftForeArm', 'LeftHand'), ('LeftHand', 'LeftHandIndex1_end'), ('RightArm', 'RightForeArm'), ('RightForeArm', 'RightHand'), ('RightHand', 'RightHandIndex1_end'),
         ('LeftUpLeg', 'LeftLeg'), ('LeftLeg', 'LeftFoot'), ('RightUpLeg', 'RightLeg'), ('RightLeg', 'RightFoot')]
def rotvec(R, last): # near the one before, so that two frames can be blended
    c = np.clip((np.trace(R) - 1) / 2, -1, 1); a = np.arccos(c); v = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]); l = np.linalg.norm(v)
    v = v / l * a if l > 1e-6 else np.zeros(3)
    if last is not None and np.linalg.norm(v) > 1e-6:
        w = v - v / np.linalg.norm(v) * 2 * np.pi
        if np.linalg.norm(w - last) < np.linalg.norm(v - last): v = w
    return v
out, table, at = [], [], 0
for name, (file, a, hit, b, aim, step) in CLIPS.items():
    N, P, R = read(f'{sys.argv[1]}/{file}.bvh'); I = {n: i for i, n in enumerate(N)}; J = lambda n: P[:, I[n]]
    stand = {'77_16': 118, '90_18': 14}.get(file, a); feet = (J('LeftFoot') + J('RightFoot')) / 2
    if aim is None: h = J('LeftUpLeg')[stand] - J('RightUpLeg')[stand]; aim = np.degrees(np.arctan2(-h[2], h[0]))
    g = min(J('LeftFoot')[stand, 1], J('RightFoot')[stand, 1]) - 0.085; tall = np.percentile(J('Hips')[:, 1], 95) - g; spot = feet[stand] if file in ('77_16', '90_18') else feet[a]
    t = np.radians(-aim); Y = np.array([[np.cos(t), 0, np.sin(t)], [0, 1, 0], [-np.sin(t), 0, np.cos(t)]]); S = np.diag([1, 1, -1.0]) # the target ahead, then z turned to point back
    rows, last = [], [None] * 3; F = list(range(a, b + (1 if step > 0 else -1), step))
    for f in F:
        row = []
        for p, q in LIMBS: v = S @ Y @ (P[f, I[q]] - P[f, I[p]]); row += list(v / np.linalg.norm(v) * 127)
        for k, n in enumerate(('Hips', 'Spine1', 'Head')): last[k] = rotvec(S @ Y @ R[f, I[n]] @ S, last[k]); row += list(last[k] * 40) # the T pose looks ahead: S (Y R) S
        for n in ('LeftFoot', 'RightFoot'): v = P[f, I[n.replace('Foot', 'ToeBase')]] - P[f, I[n]]; row.append(0.0 if aim is None else np.arcsin(np.clip(v[1] / np.linalg.norm(v), -1, 1)) * 80 + 22)
        o = S @ Y @ (P[f, I['Hips']] - spot); row += [o[0] / tall * 100, (P[f, I['Hips'], 1] - g) / tall * 100, o[2] / tall * 100]
        rows.append(row)
    A = np.array(rows); K = np.array([1, 2, 1]) / 4; A[1:-1] = K[0] * A[:-2] + K[1] * A[1:-1] + K[2] * A[2:] # the tremble of the markers
    if np.abs(A).max() > 127: print(name, 'over', np.abs(A).max(), file=sys.stderr)
    table.append(f"{name}:{{o:{at},n:{len(F)},h:{abs(hit - a) // abs(step)},s:{len(F) * abs(step) / 30:.2f}}}"); at += len(F) * 44; out.append(np.clip(np.round(A), -127, 127).astype(np.int8).tobytes())
print("// Made by tools/motion/fight.py, not by hand: recorded movements of a fight, from the CMU library (mocap.cs.cmu.edu, free for any use).\n// o: first byte, n: frames, h: the frame of the blow, s: seconds as recorded")
print("window.__bouts = {" + ', '.join(table) + ",\n  data: Int8Array.from(atob('" + base64.b64encode(b''.join(out)).decode() + "'), (c) => c.charCodeAt(0))};")
