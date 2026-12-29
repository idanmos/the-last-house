# bvh.py: reads a BVH file of the CMU library into places of the joints, in metres: x to the person's own left, y up, z back.
import numpy as np
def read(path, step=4):
    names, parent, off, chan, stack = [], [], [], [], []
    L = open(path, encoding='latin1').read().split('\n'); i = 0
    while 'MOTION' not in L[i]:
        w = L[i].split(); i += 1
        if not w: continue
        if w[0] in ('ROOT', 'JOINT', 'End'): names.append(w[-1] if w[0] != 'End' else names[-1] + '_end'); parent.append(stack[-1] if stack else -1); chan.append([])
        elif w[0] == '{': stack.append(len(names) - 1)
        elif w[0] == '}': stack.pop()
        elif w[0] == 'OFFSET': off.append([float(v) for v in w[1:4]])
        elif w[0] == 'CHANNELS': chan[-1] = w[2:]
    D = np.array([[float(v) for v in l.split()] for l in L[i + 3:] if l.strip()])[1::step] # the first frame of every file is a T pose
    F, N = len(D), len(names); P = np.zeros((F, N, 3)); R = np.zeros((F, N, 3, 3)); c = 0
    def rot(ax, a):
        a = np.radians(a); C, S, O, I = np.cos(a), np.sin(a), np.zeros(F), np.ones(F)
        M = {'X': [I, O, O, O, C, -S, O, S, C], 'Y': [C, O, S, O, I, O, -S, O, C], 'Z': [C, -S, O, S, C, O, O, O, I]}[ax]
        return np.stack(M, 1).reshape(F, 3, 3)
    for j in range(N):
        t = np.tile(np.array(off[j], float), (F, 1)); r = np.tile(np.eye(3), (F, 1, 1))
        for k, ch in enumerate(chan[j]):
            v = D[:, c + k]
            if 'position' in ch: t[:, 'XYZ'.index(ch[0])] = v if j == 0 else t[:, 'XYZ'.index(ch[0])]
            else: r = r @ rot(ch[0], v)
        c += len(chan[j])
        if parent[j] < 0: P[:, j], R[:, j] = t, r
        else: q = parent[j]; P[:, j] = P[:, q] + np.einsum('fij,fj->fi', R[:, q], t); R[:, j] = R[:, q] @ r
    return names, P * 0.05644, R # the library's unit: 1 / 0.45 inches
