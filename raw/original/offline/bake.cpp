// Deterministic cosine-weighted hemispherical visibility. BVH first-hit traversal.
// Shared surfaces test one model, variant-specific surfaces test their own.
#include <vector>
#include <algorithm>
#include <cmath>
#include <fstream>
#include <iostream>
using namespace std;
struct V {
 float x,y,z;
 float operator[](int i)const{return i==0?x:i==1?y:z;}
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float b)const{return {x*b,y*b,z*b};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/sqrtf(max(1e-13f,dot(*this))));}
};
struct Point{V p;float n,style;};
struct Face{V o,a,b,c;int style;};
struct Box{
 V lo={1e5,1e5,1e5},hi={-1e5,-1e5,-1e5};
 void add(V p){
  lo={min(lo.x,p.x),min(lo.y,p.y),min(lo.z,p.z)};
  hi={max(hi.x,p.x),max(hi.y,p.y),max(hi.z,p.z)};
 }
 bool hit(V o,V inv,float d)const{
  float near=0;
  for(int i=0;i<3;i++){
    float a=(lo[i]-o[i])*inv[i],b=(hi[i]-o[i])*inv[i];
    if(a>b)swap(a,b);
    near=max(a,near);d=min(b,d);
  }
  return near<d+1e-6f;
 }
};
struct Node{Box bounds;int a,b,left=-1,right=-1,axis=0;};
vector<Node> nodes;
vector<Face> tris;
int build(int a,int b){
 int index=nodes.size();nodes.push_back({});
 Node node;node.a=a;node.b=b;Box centers;
 for(int i=a;i<b;i++){
   auto &t=tris[i];centers.add(t.c);node.bounds.add(t.o);node.bounds.add(t.o+t.a);node.bounds.add(t.o+t.b);
 }
 if(b-a>6){
  V e=centers.hi-centers.lo;int k=node.axis=e.x>max(e.y,e.z)?0:e.y>e.z?1:2,m=(a+b)/2;
  nth_element(tris.begin()+a,tris.begin()+m,tris.begin()+b,[k](const Face& u,const Face& v){return u.c[k]<v.c[k];});
  node.left=build(a,m);node.right=build(m,b);
 }
 nodes[index]=node;return index;
}
void cast(int i,V o,V r,V inv,float& d,int style){
 const Node &n=nodes[i];
 if(!n.bounds.hit(o,inv,d))return;
 if(n.left>=0){
   bool rev=r[n.axis]<0;
   cast(rev?n.right:n.left,o,r,inv,d,style);
   cast(rev?n.left:n.right,o,r,inv,d,style);
   return;
 }
 for(int j=n.a;j<n.b;j++){
  auto &t=tris[j];if(t.style&&style!=t.style)continue;
  V p=r.cross(t.b);float det=t.a.dot(p);
  if(fabsf(det)<1e-9)continue;
  V s=o-t.o;float u=s.dot(p)/det;if(u<0||u>1)continue;
  V q=s.cross(t.a);float v=r.dot(q)/det;if(v<0||u+v>1)continue;
  float h=t.b.dot(q)/det;if(h>.001&&h<d)d=h;
 }
}
int main(){
 ifstream f("mesh",ios::binary|ios::ate);size_t n=f.tellg()/sizeof(Point);f.seekg(0);
 vector<Point> v(n);f.read((char*)v.data(),n*sizeof(Point));
 for(int i=0;i<n;i+=3){
  V o=v[i].p,a=v[i+1].p-o,b=v[i+2].p-o;
  tris.push_back({o,a,b,o+(a+b)*(1.f/3),int(v[i].style)});
 }
 build(0,tris.size());cerr<<n<<" vertices\n";vector<char> out(n,'A');
 #pragma omp parallel for schedule(dynamic,512) num_threads(6)
 for(int i=0;i<(int)n;i++){
  if(i%6==3&&v[i].n==v[i-3].n&&v[i].p.x==v[i-3].p.x&&v[i].p.y==v[i-3].p.y&&v[i].p.z==v[i-3].p.z && i%512>=3){out[i]=out[i-3];continue;}
  V p=v[i].p;int mask=v[i].n;
  V normal=V{float((mask>>16)-127),float((mask>>8&255)-127),float((mask&255)-127)}.unit();
  V u=normal.cross(fabsf(normal.y)<.91f?V{0,1,0}:V{0,0,1}).unit(),w=normal.cross(u);
  int j=i/3*3;V step=(v[j].p+v[j+1].p+v[j+2].p)*(1.f/3)-p;
  V origin=p+normal*.018f+step*min(.27f,.076f/sqrtf(1e-8f+step.dot(step)));
  bool center=fabsf(p.x)<50&&fabsf(p.z)<120;
  int N=center?44:16;
  float occ=0;
  for(int k=0;k<N;k++){
   float h=(.5f+k)/N,s=sqrtf(h),a=2.399963f*k;
   V ray=normal*sqrtf(1-h)+u*(s*cosf(a))+w*(s*sinf(a)),inv={1/(ray.x+1e-13f),1/(ray.y+1e-13f),1/(ray.z+1e-13f)};
   float d=4.8f;cast(0,origin,ray,inv,d,max(1,int(v[i].style)));
   occ+=(1-d/4.8f)/(1+d*.46f);
  }
  out[i]='A'+min(25,int(occ*25/N+.5f));
 }
 ofstream("light",ios::binary).write(out.data(),n);
}
