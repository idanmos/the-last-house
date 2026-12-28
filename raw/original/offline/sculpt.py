"""Sculpt and retopologize the horse and human face. No external assets.
Signed-distance unions in metres, indexed meshes with baked vertex colours.
"""
import vtk, numpy as np, base64
from vtk.util.numpy_support import numpy_to_vtk,vtk_to_numpy
from scipy.ndimage import gaussian_filter, map_coordinates
def grid(mn,mx,k):
    global orig,field,step,X,Y,Z
    orig=np.array(mn);step=k
    n=np.ceil((mx-orig)/step).astype(int)
    field=np.full(n[::-1],10,np.float32)
    Z,Y,X=np.ogrid[:n[2],:n[1],:n[0]]
    X,Y,Z=[(v*k+o).astype('f') for v,o in zip([X,Y,Z],orig)]
def blob(x,y,z,w,h,d,k=.03,pitch=0,cut=False):
    c,s=np.cos(pitch),np.sin(pitch)
    ext=np.array([w,h*abs(c)+d*abs(s),d*abs(c)+h*abs(s)])+max(k*2.4,step*4)
    start=np.maximum(0, np.floor(([x,y,z]-orig-ext)/step).astype(int))
    end=np.ceil(([x,y,z]-orig+ext)/step).astype(int)
    i,j,l=[slice(a,b) for a,b in zip(start,end)]
    u=X[:,:,i]-x;v=Y[:,j,:]-y;r=Z[l,:,:]-z
    dst=field[l,j,i];sgn=-1 if cut else 1
    t=(np.sqrt((u/w)**2+((v*c+r*s)/h)**2+((r*c-v*s)/d)**2)-1)*min(w,h,d)
    a=sgn*dst
    dst[:]=sgn*(np.minimum(a,t)-.25*np.maximum(k-abs(a-t),0)**2/k)
def capsule(a,b,r,R,k):
    a,b=np.array(a),np.array(b)
    e=max(r,R)+2.4*k
    i,j,l=[slice(v,u) for v,u in zip(np.maximum(0,np.floor((np.minimum(a,b)-e-orig)/step).astype(int)),np.ceil((np.maximum(a,b)+e-orig)/step).astype(int))]
    dst=field[l,j,i];v=b-a
    x,y,z=X[:,:,i]-a[0],Y[:,j,:]-a[1],Z[l,:,:]-a[2]
    u=np.clip((x*v[0]+y*v[1]+z*v[2])/np.dot(v,v),0,1)
    d=np.sqrt((x-u*v[0])**2+(y-u*v[1])**2+(z-u*v[2])**2)-r-u*(R-r)
    dst[:]=np.minimum(dst,d)-.25*np.maximum(k-abs(dst-d),0)**2/k
def soft(a,b,x):
    f=np.clip((x-a)/(b-a),0,1)
    return f*f*(3-2*f)
def mesh(count,name,color):
    image=vtk.vtkImageData()
    image.SetDimensions(*field.shape[::-1]);image.SetOrigin(*orig);image.SetSpacing(*([step]*3))
    data=numpy_to_vtk(field.ravel(),deep=True)
    image.GetPointData().SetScalars(data)
    edge=vtk.vtkFlyingEdges3D();edge.SetInputData(image);edge.ComputeNormalsOff();edge.SetValue(0,0);edge.Update()
    dec=vtk.vtkQuadricDecimation();dec.SetInputConnection(edge.GetOutputPort())
    dec.SetTargetReduction(1-count/edge.GetOutput().GetNumberOfCells());dec.VolumePreservationOn();dec.Update()
    sm=vtk.vtkWindowedSincPolyDataFilter();sm.SetInputConnection(dec.GetOutputPort());sm.SetNumberOfIterations(12);sm.NormalizeCoordinatesOn();sm.SetPassBand(.16);sm.Update()
    shape=sm.GetOutput()
    pts=vtk_to_numpy(shape.GetPoints().GetData()).astype(float);idx=vtk_to_numpy(shape.GetPolys().GetConnectivityArray()).astype('<u2')
    coords=((pts-orig)/step).T[::-1]
    norms=np.column_stack([map_coordinates(gaussian_filter(field,.95,order=[int(j==i) for j in range(3)]),coords,order=1) for i in [2,1,0]])
    norms/=np.maximum(.000001,np.linalg.norm(norms,axis=1))[:,None]
    rgb=np.clip(color(*pts.T,*norms.T),10,254).astype('u1')
    assert pts.shape[0]<65535 and idx.size%3==0
    b=np.hstack(((pts*12000).round().astype('<i2').view('u1'),(norms*126+127).round().astype('u1'),rgb))
    print(name,len(pts),idx.size//3,pts.min(0),pts.max(0),flush=True)
    def code(a):return "'"+base64.b64encode(a.tobytes()).decode()+"'"
    with open('dist/sculpt.js','a') as f:f.write('const '+name+'=readSurface('+code(b)+','+code(idx)+');\n')
def bay(x,y,z,u,v,w):
    a=abs(x);grain=np.sin(z*31+y*18)*.011+np.sin(y*64+x*6+w)*.012+.022*np.cos(x*12+z*7)
    shade=.90+.116*v+.055*np.sin(2.7*y+.91*z)+grain-.14*soft(.19,0,a)*soft(1,.67,y)
    shade-=.22*soft(-.24,-1,v)*soft(1,.8,y)*soft(.45,.08,abs(z))
    col=np.array([160,83,46])[None,:]*shade[:,None]
    def tint(k,c):col[:]=col*(1-k[:,None])+np.array(c)[None,:]*k[:,None]*(.94+.11*v+grain)[:,None]
    tint(soft(.83,.27,y),[51,33,29])
    tint(soft(1.0,1.46,-z)*soft(1.81,1.62,y),[69,52,45])
    tint(soft(.144,.106,y+.011*np.sin(x*81+z*46))*(x>0),[211,179,139])
    blaze=soft(.047,.023,a+.01*np.sin(y*57))*soft(1.68,1.89,y)*soft(1.24,1.30,-z)*soft(-.55,-.93,w)
    tint(blaze,[232,217,191])
    return col
def skin(x,y,z,u,v,w):
    a=abs(x)
    def g(x0,y0,b,h):return np.exp(-((a-x0)/b)**2-((y-y0)/h)**2)*soft(-.04,-.08,z)
    e=np.ones_like(x)*.934+.11*v-.28*g(.037,1.586,.023,.011)-.17*g(.015,1.542,.019,.006)-.2*g(.031,1.526,.012,.011)-.21*g(.01,1.512,.039,.009)
    e+=.079*g(.059,1.557,.022,.014)+.06*g(0,1.558,.013,.021)
    col=np.repeat(e[:,None],3,axis=1)*202
    col[:,1:]-=g(.055,1.554,.025,.018)[:,None]*13
    col[:,1:]-=g(0,1.522,.027,.006)[:,None]*58
    return col
open('dist/sculpt.js','w').write("""'use strict';
// Decoded once. Positions, outward normals and local colour at each vertex.
function readSurface(pos,faces){
 const v=Uint8Array.from(atob(pos),c=>c.charCodeAt(0)),d=new Int16Array(v.buffer);
 const count=v.length/12,b=new Float32Array(count*9);
 for(let i=0;i<count;i++)for(let j=0;j<3;j++){
  b[i*9+j]=d[6*i+j]/12000;b[i*9+3+j]=(v[i*12+6+j]-127)/126;b[i*9+6+j]=v[i*12+9+j]
 }
 return {b,ix:new Uint16Array(Uint8Array.from(atob(faces),c=>c.charCodeAt(0)).buffer),temp:new Float32Array(count*10)}
}
""")
grid([-.54,-.02,-1.73],[.54,2.21,1.16],.0115)
# Ribcage, belly, withers, croup, sternum, lumbar hollow.
blob(0,1.204,-.186,.345,.358,.681,.11,.025)
blob(0,1.224,.31,.30,.275,.461,.078,-.17)
blob(0,1.255,.64,.329,.326,.342,.093,-.06)
blob(0,1.294,-.562,.298,.327,.315,.088,.24)
blob(0,1.11,-.654,.213,.227,.22,.071)
blob(0,1.487,-.375,.178,.137,.28,.049,.22)
for side in [-1,1]:
    x=side*.171
    blob(x,1.207,-.567,.147,.32,.214,.086,.31)
    blob(x,1.26,.624,.17,.331,.307,.067,-.19)
    blob(x,1.051,.503,.145,.281,.182,.059,.31)
    blob(x,1.037,.737,.112,.257,.152,.044,.068)
    # Scapula, forearm, carpus, cannon, fetlock and pastern.
    capsule((x,1.207,-.69),(x,.897,-.536),.105,.093,.055)
    capsule((x,.929,-.554),(x,.515,-.666),.085,.047,.032)
    blob(x,.804,-.603,.081,.181,.096,.021,.23)
    blob(x,.523,-.645,.052,.076,.074,.018)
    capsule((x,.492,-.662),(x,.177,-.636),.041,.034,.021)
    capsule((x,.488,-.624),(x,.179,-.599),.026,.024,.012)
    blob(x,.176,-.632,.05,.051,.059,.019)
    capsule((x,.174,-.639),(x,.078,-.684),.038,.049,.017)
    # Haunch, stifle, hock, tendons.
    capsule((x,1.147,.575),(x,.879,.44),.143,.104,.047)
    capsule((x,.892,.461),(x,.546,.763),.113,.051,.031)
    blob(x,.807,.586,.083,.198,.094,.025,-.716)
    capsule((x,1.032,.745),(x,.558,.802),.08,.031,.019)
    blob(x,.535,.754,.056,.073,.078,.019,-.31)
    capsule((x,.524,.738),(x,.166,.678),.044,.035,.023)
    capsule((x,.546,.778),(x,.17,.714),.034,.023,.015)
    blob(x,.17,.683,.05,.057,.064,.017)
    capsule((x,.161,.682),(x,.08,.627),.039,.049,.019)
# Arched neck, crest and lower throat.
blob(0,1.548,-.787,.209,.504,.221,.087,-.646)
capsule((0,1.49,-.534),(0,1.924,-.989),.149,.095,.053)
blob(0,1.69,-.87,.139,.319,.184,.061,-.516)
blob(0,1.845,-1.112,.135,.187,.184,.052,.16)
blob(0,1.76,-1.136,.144,.149,.131,.027)
blob(0,1.776,-1.283,.102,.274,.115,.029,.895)
blob(0,1.688,-1.305,.086,.242,.081,.02,.972)
blob(0,1.585,-1.464,.1,.095,.105,.023,.67)
blob(0,1.534,-1.425,.078,.069,.081,.016,.82)
for s in [-1,1]:
    blob(s*.098,1.896,-1.238,.034,.044,.063,.014,.63)
    blob(s*.119,1.875,-1.242,.022,.022,.035,.009,.68,True)
    blob(s*.075,1.589,-1.492,.035,.041,.044,.012)
    blob(s*.091,1.59,-1.518,.02,.023,.029,.007,.55,True)
mesh(16700,'bayHorse',bay)
grid([-.13,1.445,-.165],[.13,1.765,.155],.0021)
blob(0,1.616,.007,.09,.11,.103,.012)
blob(0,1.571,-.026,.081,.083,.079,.013)
blob(0,1.548,-.02,.071,.069,.075,.008)
blob(0,1.512,-.059,.057,.035,.044,.009)
blob(0,1.494,-.081,.038,.022,.029,.008)
for s in [-1,1]:
    blob(s*.049,1.56,-.064,.031,.024,.03,.012)
    blob(s*.036,1.586,-.102,.029,.014,.013,.004,0,True)
    blob(s*.037,1.602,-.084,.033,.009,.021,.009)
    blob(s*.086,1.562,.003,.016,.031,.019,.005,.12)
    blob(s*.098,1.564,.003,.008,.022,.012,.003,0,True)
blob(0,1.566,-.105,.011,.04,.013,.007,.342)
blob(0,1.55,-.119,.014,.011,.015,.005)
for s in [-1,1]:
    blob(s*.012,1.547,-.11,.009,.007,.011,.005)
    blob(s*.011,1.543,-.117,.004,.003,.005,.002,0,True)
    blob(s*.01,1.526,-.101,.017,.0045,.009,.004)
blob(0,1.518,-.101,.023,.005,.008,.004)
mesh(3400,'faceSculpt',skin)
