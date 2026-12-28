"""Prepare a close-range head with the original game's Bay mesh intact.
Run: python offline/portrait.py /path/to/base.obj dist/rider.glb
The CC0 MakeHuman mesh is available from
https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj
Requires NumPy. Input and output use the same two-mesh glTF layout.
"""
import struct,sys,json,numpy as np
from pathlib import Path

def soft(a,b,x):
    f=np.clip((x-a)/(b-a),0,1)
    return f*f*(3-2*f)

def pilgrim(obj):
    verts=[];quads=[]
    body=False
    for line in Path(obj).read_text().splitlines():
        p=line.split()
        if line.startswith('v '): verts.append([float(n) for n in p[1:]])
        if line.startswith('g '): body=p[1]=='body'
        if body and line.startswith('f '):quads.append([int(t.split('/')[0])-1 for t in p[1:]])
    v=np.array(verts)
    faces=np.array(quads)
    # Remove the torso at the middle of the neck. Tuck the open ring inside
    # the articulated neck to avoid a hard cut underneath the jaw.
    keep=(v[:,1]>6.08)&(abs(v[:,0])<1)
    faces=faces[keep[faces].all(axis=1)]
    idx,faces=np.unique(faces,return_inverse=True)
    faces=faces.reshape(-1,4)
    tri=np.vstack((faces[:,[0,1,2]],faces[:,[0,2,3]]))
    w,h,d=v[idx].T
    # Half-open lips, eye centres, tip of nose and neck in the rig's metre scale.
    x=-w*.111
    y=np.interp(h,[6.08,6.1588,6.604,6.91,7.284,8.4913],[1.467,1.473,1.522,1.553,1.584,1.724])
    z=.041-d*.102
    z+=.019*soft(1.609,1.684,y)*soft(0,-.068,z)+.026*soft(.005,.076,z)
    throat=soft(1.537,1.473,y)*soft(1.1,.62,d)
    z+=throat*(.013+.55*(.024-z))
    x*=1-.28*throat
    a=abs(x)
    def patch(center,H,W,R):
        return np.exp(-((a-center)/W)**2-((y-H)/R)**2)*soft(-.04,-.078,z)
    z-=.0018*patch(0,1.556,.013,.016)
    z+=.0055*patch(.009,1.524,.032,.015)
    pos=np.array([x,y,z]).T
    # Angle-weighted outward normals avoid triangulation bias at the lids.
    n=np.zeros_like(pos)
    for corner in range(3):
        i=tri[:,corner]
        u=pos[tri[:,(corner+1)%3]]-pos[i];v=pos[tri[:,(corner+2)%3]]-pos[i]
        normal=np.cross(u,v);length=np.linalg.norm(normal,axis=1)
        f=np.arctan2(length,(u*v).sum(axis=1))/np.maximum(length,1e-14)
        np.add.at(n,i,normal*f[:,None])
    n/=np.maximum(1e-10,np.linalg.norm(n,axis=1)[:,None])
    assert n[z<-.125,2].mean()<0
    shade=.97+.074*n[:,1]-.21*patch(.034,1.586,.024,.013)-.16*patch(.013,1.545,.012,.004)
    shade-=.105*patch(.024,1.523,.010,.009)+.092*patch(0,1.51,.032,.006)
    shade+=.06*patch(.047,1.561,.024,.017)+.025*patch(.004,1.569,.014,.021)
    tint=np.repeat(shade[:,None],3,axis=1)*201
    tint[:,1:]-=patch(.05,1.556,.021,.015)[:,None]*14
    tint[:,1:]-=patch(0,1.522,.026,.007)[:,None]*58
    tint*=1-.46*(patch(.034,1.584,.019,.009)*soft(-.101,-.091,z))[:,None]
    tint*=1-.46*(patch(.01,1.544,.010,.004)*soft(.26,-.3,n[:,1]))[:,None]
    tint*=1-.66*(patch(0,1.522,.026,.003)*soft(-.11,-.106,z))[:,None]
    return (pos.astype('<f4'),n.astype('<f4'),np.clip(tint/255,.02,.99).astype('<f4'),tri.astype('<u2').ravel())

def update(obj,filename):
    blob=Path(filename).read_bytes()
    j=struct.unpack_from('<I',blob,12)[0]
    data=json.loads(blob[20:20+j])
    views=data['bufferViews']; acc=data['accessors']
    out=bytearray(blob[28+j:28+j+views[4]['byteOffset']])
    for i,val in enumerate(pilgrim(obj),start=4):
        acc[i]['count']=len(val)
        if i==4:
            acc[i]['min']=val.min(0).tolist();acc[i]['max']=val.max(0).tolist()
        views[i]['byteOffset']=len(out);views[i]['byteLength']=val.nbytes
        out.extend(val.tobytes());out.extend(bytes(-len(out)%4))
    data['buffers'][0]['byteLength']=len(out)
    data['asset']['generator']='Blender 4.3 with custom portrait retopology'
    data['asset']['copyright']='Pilgrim head adapted from MakeHuman base.obj (CC0, 2020).'
    data["meshes"][1]["extras"]={"headRig":2}
    js=json.dumps(data,separators=(',',':')).encode()
    js+=b' '*(-len(js)%4)
    Path(filename).write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(js)+len(out)+28,len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+out)
    print(acc[4],acc[7])
if __name__=='__main__': update(*sys.argv[1:])
