// Position-based cloth. Threads between neighbours, a pull toward the worn position, body capsules that push out.
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}V;
void sim(int n,int frames,int loops,int sub,int iters,float dt,V*tgt/*frames*n*/,float*pull,int ne,int*e,float*rest,float*ke,int nc,V*cap/*frames*nc*2*/,float*cr/*nc*2*/,float*skin/*n: extra gap*/,float wind,float drag,V*out/*2*frames*n*/){
  V*p=malloc(n*sizeof(V)),*q=malloc(n*sizeof(V)),*v=calloc(n,sizeof(V)); memcpy(p,tgt,n*sizeof(V)); float h=dt/sub;
  for(int f=0;f<frames*loops;f++){ int a=f%frames,b=(f+1)%frames;
    for(int s=0;s<sub;s++){ float t=(s+1.f)/sub;
      for(int i=0;i<n;i++){ float d=1-drag*h; v[i].x*=d;v[i].y*=d;v[i].z=(v[i].z-wind)*d+wind; v[i].y-=9.8f*h; q[i]=p[i]; p[i].x+=v[i].x*h;p[i].y+=v[i].y*h;p[i].z+=v[i].z*h; }
      for(int it=0;it<iters;it++){
        for(int k=0;k<ne;k++){ int i=e[2*k],j=e[2*k+1]; float x=p[j].x-p[i].x,y=p[j].y-p[i].y,z=p[j].z-p[i].z,l=sqrtf(x*x+y*y+z*z)+1e-9f,c=(l-rest[k])/l*.5f*ke[k]; if(ke[k]<.5f&&c>0)c*=.2f; p[i].x+=x*c;p[i].y+=y*c;p[i].z+=z*c;p[j].x-=x*c;p[j].y-=y*c;p[j].z-=z*c; }
        for(int i=0;i<n;i++){ V A=tgt[a*n+i],B=tgt[b*n+i]; float k=pull[i]; p[i].x+=(A.x+(B.x-A.x)*t-p[i].x)*k;p[i].y+=(A.y+(B.y-A.y)*t-p[i].y)*k;p[i].z+=(A.z+(B.z-A.z)*t-p[i].z)*k;
          for(int c=0;c<nc;c++){ V*C0=cap+(a*nc+c)*2,*C1=cap+(b*nc+c)*2; V o={C0[0].x+(C1[0].x-C0[0].x)*t,C0[0].y+(C1[0].y-C0[0].y)*t,C0[0].z+(C1[0].z-C0[0].z)*t},w={C0[1].x+(C1[1].x-C0[1].x)*t-o.x,C0[1].y+(C1[1].y-C0[1].y)*t-o.y,C0[1].z+(C1[1].z-C0[1].z)*t-o.z};
            float x=p[i].x-o.x,y=p[i].y-o.y,z=p[i].z-o.z,u=(x*w.x+y*w.y+z*w.z)/(w.x*w.x+w.y*w.y+w.z*w.z); u=u<0?0:u>1?1:u; x-=w.x*u;y-=w.y*u;z-=w.z*u; float l=sqrtf(x*x+y*y+z*z)+1e-9f,r=cr[2*c]+(cr[2*c+1]-cr[2*c])*u+skin[i]; if(l<r){float m=(r-l)/l;p[i].x+=x*m;p[i].y+=y*m;p[i].z+=z*m;} }
          if(p[i].y<.03f)p[i].y=.03f; } }
      for(int i=0;i<n;i++){ v[i].x=(p[i].x-q[i].x)/h;v[i].y=(p[i].y-q[i].y)/h;v[i].z=(p[i].z-q[i].z)/h; float l=sqrtf(v[i].x*v[i].x+v[i].y*v[i].y+v[i].z*v[i].z); if(l>4){float k=4/l;v[i].x*=k;v[i].y*=k;v[i].z*=k;} } }
    int g=f-(loops-2)*frames; if(g>=0)memcpy(out+(size_t)g*n,p,n*sizeof(V)); }
  free(p);free(q);free(v); }
