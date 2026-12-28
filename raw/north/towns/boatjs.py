# boatjs.py <game tree>: the one boat of the whole game, from models.py into shared/boat.js (the towns laid at run time hold the same model in their own file)
import pickle,sys,base64,re,numpy as np
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
L=pickle.load(open('models.pkl','rb')); G=np.random.default_rng(3)
def shaded(m):
    P,N,F=m['P'],m['N'],m['F']; sc=rs.EmbreeScene(); TriangleMesh(sc,P[F].astype('f4')); occ=np.zeros(len(P))
    for _ in range(48): d=G.normal(size=P.shape); d/=np.linalg.norm(d,axis=1,keepdims=True); d+=N; d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6); h=sc.run((P+N*.006).astype('f4'),d.astype('f4'),query='INTERSECT',output=True); occ+=(h['primID']<0)|(h['tfar']>2.5)
    ao=occ/48; return m['T']*np.clip(.35+.65*ao/np.quantile(ao,.95),0,1)[:,None]*(1+(G.random((len(P),1))-.5)*.1)
A,B=L['boat'],L['sailboat']; Ta,Tb=shaded(A),shaded(B); q=lambda m:[tuple(k) for k in np.round(m['P'][m['F']].mean(1)*400).astype(int)]
qa,qb=q(A),q(B); sa,sb=set(qa),set(qb); both=np.array([k in sb for k in qa]); onlyb=np.array([k not in sa for k in qb]); cloth=lambda m,F:m['L'][F[:,0]]==9 if False else None
CL=int(np.bincount(L['nets']['L'].astype(int)).argmax())
def isail(m,F): return (m['L'][F[:,0]]==CL)&(m['P'][F][:,:,1].min(1)>1.1)&(np.ptp(m['P'][F].reshape(-1,9)[:,[1,4,7]],axis=1)<1.)&(m['P'][F][:,:,0].min(1)>.2)&(m['P'][F][:,:,0].max(1)<1.2)
sets=[(A,Ta,A['F'][both]),(A,Ta,A['F'][~both]),(B,Tb,B['F'][onlyb])]; out=[]; S=5/32000
for m,T,F in sets:
    s=isail(m,F)
    for K in(F[~s],F[s]):
        if len(K)==0: out.append(['','','']); continue
        u,i=np.unique(K,return_inverse=True); b=lambda a:base64.b64encode(a.tobytes()).decode(); out.append([b(np.round(m['P'][u]/S).astype('<i2')),b(np.round((T[u].clip(0,1))**1*255).astype('u1')),b(i.astype('<u2'))]); print(len(u),len(K))
js='''  // The fishing boat of the whole game, after the hull found at Ginosar: 8.2 m long, 2.3 m wide, a closed floor of boards above the water line. Made by north/towns/boatjs.py.
  // __boat(THREE, sail) gives its meshes (wood, cloth) round the middle at the water line; __boat.at(THREE, x, z, angle, sail) puts them on the water there; __boat.floor: height of the boards
  { const DATA = %s, geos = {}, raw = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
    const build = (THREE, list) => { const P = [], K = [], I = []; for (const [p, k, i] of list) { if (!p) continue; const o = P.length / 3; for (const v of new Int16Array(raw(p))) P.push(v * %.8f); for (const v of new Uint8Array(raw(k))) K.push(Math.pow(v / 255, 2.2)); for (const v of new Uint16Array(raw(i))) I.push(v + o); }
      const g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aTop', new THREE.Float32BufferAttribute(new Float32Array(n), 1)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const parts = (THREE, sail) => { const own = sail ? 4 : 2; return geos[own] ||= [build(THREE, [DATA[0], DATA[own]]), build(THREE, [DATA[1], DATA[own + 1]])]; };
    window.__boat = (THREE, sail = false) => parts(THREE, sail).map((g, i) => { const mat = i ? window.__leather || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }) : window.__plain ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }), m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.c = [1, 1, 1]; m.userData[i ? 'cloth' : 'paint'] = true; return m; });
    window.__boat.part = (THREE, i) => geos['part' + i] ||= build(THREE, [DATA[i]]); // for sail.js: 0 hull, 1 rigging and nets, 2 oars out, 3 furled sail, 4 oars laid in, 5 open sail
    window.__boat.placed = []; // every boat put down by at(): [x, z, heading, length, width]
    window.__boat.floor = 0.12; // a boat only where it floats: at least 45 cm of water under bow, middle and stern; elsewhere nothing is built
    window.__boat.afloat = (x, z, angle) => [-3.6, 0, 3.6].every((d) => { const X = x + Math.cos(angle) * d, Z = z - Math.sin(angle) * d, h = window.__regions.heightAt(X, Z); return h != null && h < window.__seaAt(X, Z) - 0.45; });
    window.__boat.at = (THREE, x, z, angle, sail) => window.__boat.afloat(x, z, angle) ? (window.__boat.placed.push([x, z, Math.PI / 2 - angle, 8.4, 2.3]), window.__boat(THREE, sail)).map((m) => { m.position.set(x, window.__seaAt(x, z), z); m.rotation.y = angle; return m; }) : []; }
'''%(str(out).replace("'",'"').replace(' ',''),S)
open('shared/boat.js','w').write(js); print(len(js))
