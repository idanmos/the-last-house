"""Build the marketplace pouring jug in Blender. Run at the repository root.
Coordinates are metres. Keep the smooth normals and decorated clay surfaces
when flattening the evaluated mesh for the game's offline-friendly renderer.
"""
import bpy, math, base64, struct, pathlib
from math import cos,sin,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
parts=[]
def surface(name,pts,faces,colors):
    m=bpy.data.meshes.new(name)
    m.from_pydata(pts,[],faces)
    m.update()
    obj=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(obj)
    for i,p in enumerate(m.polygons):
        p.use_smooth=True
        p.material_index=colors[i]
    mod=obj.modifiers.new('Wheel finish','SUBSURF')
    mod.levels=1
    mod.render_levels=1
    parts.append(obj)
def lathe():
    # Flaring foot, wheel thrown body, shoulder, chimney, pinched spout, inner surface.
    rings=[(.002,.004),(.075,.004),(.086,.009),(.085,.024),(.071,.031),(.086,.057),(.139,.128),(.158,.181),(.158,.217),(.153,.236),(.151,.241),(.149,.246),(.146,.253),(.141,.262),(.137,.267),(.134,.272),(.114,.299),(.059,.33),(.049,.347),(.049,.382),(.05,.39),(.051,.403),(.054,.432),(.074,.455),(.077,.462),(.074,.47),(.064,.471),(.055,.463),(.039,.427),(.038,.366),(.036,.334),(.012,.317),(.001,.317)]
    pts=[];faces=[];cols=[];n=32
    for j,(r,z) in enumerate(rings):
        for i in range(n):
            a=i*2*pi/n
            sp=max(0,cos(a))**7*max(0,(z-.428)/.04)
            pts.append((r*cos(a)+sp*.047,r*sin(a)*(1-.67*sp),z+.013*sp+.0007*sin(3*a+z*7)))
            if j:
                b=(j-1)*n
                u=b+i;v=b+(i+1)%n
                faces.append((u,v,v+n,u+n))
                cols.append(3 if j>=29 else 1 if j in (3,10,15,20,25) else 2 if j in (11,14,21,24) else 0)
    surface('Spouted jug',pts,faces,cols)
lathe()
path=[(-.091,.293),(-.118,.289),(-.148,.304),(-.164,.346),(-.161,.393),(-.146,.433),(-.108,.449),(-.066,.438),(-.044,.413),(-.032,.401)]
def handle():
    pts=[];faces=[];cols=[]
    for j,(x,z) in enumerate(path):
        x0,z0=path[max(0,j-1)];x1,z1=path[min(len(path)-1,j+1)]
        a=math.atan2(z1-z0,x1-x0)
        for i in range(12):
            w=2*pi*i/12
            pts.append((x-.013*sin(a)*cos(w),.021*sin(w),z+.013*cos(a)*cos(w)))
            if j:
                v=12*(j-1)+i;b=12*(j-1)+(i+1)%12
                faces.append((v,b,b+12,v+12));cols.append(0)
    surface('Strap handle',pts,faces,cols)
handle()
bpy.context.view_layer.update()
data=bytearray()
for part in parts:
    mesh=part.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    mesh.calc_loop_triangles()
    for face in mesh.loop_triangles:
        data.append(face.material_index)
        for i in face.vertices:
            v=mesh.vertices[i]
            data+=struct.pack('<hhhbbb',*[round(u*20000) for u in v.co],*[round(u*125) for u in v.normal])
blob=base64.b64encode(data).decode()
pathlib.Path('dist/ewer.js').write_text("""'use strict';
// Blender evaluated mesh, compact position and normal stream.
const jugData=new DataView(Uint8Array.from(atob('"""+blob+"""'),c=>c.charCodeAt(0)).buffer);
function pouringJug(x,y,z,angle,size=1,clay=0xc47042){
 let a=cos(angle),b=sin(angle),buf=jugData,i=0;
 function point(){
  let X=buf.getInt16(i,true)/20000,Z=-buf.getInt16(i+2,true)/20000,Y=buf.getInt16(i+4,true)/20000;
  let nx=buf.getInt8(i+6)/125,nz=-buf.getInt8(i+7)/125,ny=buf.getInt8(i+8)/125;
  i+=9;
  return [x+size*(a*X-b*Z),y+Y*size,z+size*(b*X+a*Z),.8+.19*smooth(0,.18,Y)+ny*.088,X*2+Z*3,Y*2,normalKey(a*nx-b*nz,ny,b*nx+a*nz)]
 }
 const palette=[clay,0x6a3121,0xeac893,0x572a1b];
 while(i<buf.byteLength){
  const k=buf.getUint8(i++),A=point(),B=point(),C=point();
  face(A,B,C,null,palette[k],26)
 }
}
""")
print('Jug',len(data)//28,'triangles')
