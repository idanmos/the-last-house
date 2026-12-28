 const depthProg=prog(`
 layout(location=0) in vec3 pos;
 layout(location=3) in vec2 mat;
 uniform vec2 center,tilt;
 uniform float span;
 void main(){
   gl_Position=vec4((pos.xz-pos.y*tilt-center)/span,-pos.y/144.,1.);
   if((mat.x>=24.&&mat.x<=25.)||mat.x==12.||mat.x==7.||mat.x==14.||mat.x==16.||mat.x==19.)gl_Position=vec4(3.,3.,3.,1.);
 }`,`void main(){}`);
 const heavens=prog(`
 out vec2 a;
 void main(){a=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(a,1.,1.);}`,`
 in vec2 a;
 uniform vec4 ang;
 uniform vec2 fov;
 uniform sampler2D sk;
 uniform float tm;
 uniform float night;
 uniform float overcast;
 out vec4 pixel;
 float starHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vNoise(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(starHash(i),starHash(i+vec2(1.,0.)),f.x),mix(starHash(i+vec2(0.,1.)),starHash(i+vec2(1.,1.)),f.x),f.y);
 }
 float fbmCloud(vec2 p){
   float v=.54*vNoise(p);
   p=mat2(.8,-.6,.6,.8)*p*2.04+vec2(1.7,3.1);
   v+=.29*vNoise(p);
   p=mat2(.8,-.6,.6,.8)*p*2.06+vec2(2.3,1.9);
   return v+.17*vNoise(p);
 }
 void main(){
 vec2 v=a*fov;float f=ang.w-ang.z*v.y;
 vec3 ray=normalize(vec3(v.x*ang.y+f*ang.x,v.y*ang.w+ang.z,v.x*ang.x-f*ang.y));
 float az=atan(ray.x,ray.z);
 vec3 skyCol=texture(sk,vec2(.5+az*(1./6.2831853),max(.002,ray.y))).rgb;
 if(ray.y>.015){
   vec2 cp=ray.xz/(ray.y+.18)*1.35+vec2(tm*.0065,tm*.0032);
   float nMain=fbmCloud(cp);
   float cLo=.52-overcast*.20;
   if(nMain>cLo){
     float dens=smoothstep(cLo,.82-overcast*.12,nMain)*smoothstep(.015,.20,ray.y);
     vec2 cpLit=cp+vec2(.16,.11);
     float nLit=vNoise(cpLit)*.62+vNoise(cpLit*2.05)*.38;
     float selfShadow=clamp(.55+(nMain-nLit)*2.4,0.,1.);
     vec3 cloudTop=mix(vec3(1.0,.97,.91),vec3(.74,.78,.84),overcast*.72);
     vec3 cloudBase=mix(vec3(.70,.74,.80),vec3(.44,.49,.56),overcast*.78);
     vec3 dayCloud=mix(cloudBase,cloudTop,selfShadow);
     vec3 cloudTint=mix(dayCloud,vec3(.18,.22,.30),smoothstep(.12,.72,night));
     skyCol=mix(skyCol,cloudTint,dens*(.56+overcast*.32));
   }
 }
 if(night>.05&&ray.y>.03){
   vec2 sph=vec2(az,asin(clamp(ray.y,0.,1.)));
   vec2 sp1=sph*92.;
   vec2 id1=floor(sp1),gv1=fract(sp1)-.5;
   float h1=starHash(id1);
   if(h1>.945){
     float d1=length(gv1-(vec2(fract(h1*17.3),fract(h1*31.7))-.5)*.55);
     float tw1=.72+.28*sin(tm*(1.8+fract(h1*9.1)*3.6)+h1*40.);
     float st1=smoothstep(.085,.012,d1)*tw1*smoothstep(.03,.20,ray.y)*smoothstep(.05,.55,night);
     skyCol+=mix(vec3(.78,.88,1.),vec3(1.,.92,.78),fract(h1*7.3))*st1*1.15;
   }
   vec2 sp2=sph*185.;
   vec2 id2=floor(sp2),gv2=fract(sp2)-.5;
   float h2=starHash(id2+41.7);
   if(h2>.935){
     float d2=length(gv2-(vec2(fract(h2*19.1),fract(h2*27.9))-.5)*.5);
     float st2=smoothstep(.075,.01,d2)*smoothstep(.06,.28,ray.y)*smoothstep(.15,.72,night);
     skyCol+=vec3(.86,.91,1.)*st2*.45;
   }
   float md=max(dot(ray,vec3(-.3813,.5218,.7626)),0.);
   if(md>.75){
     float m2=md*md,m4=m2*m2,m8=m4*m4,m16=m8*m8,m48=m16*m16*m16;
     float mVis=smoothstep(.12,.68,night);
     skyCol+=vec3(.78,.86,1.)*(smoothstep(.9988,.9995,md)*.85+m48*.18)*mVis;
   }
 }
 pixel=vec4(skyCol,1.);
 }`);
 const heavensNightLoc=gl.getUniformLocation(heavens,'night');
 const heavensOvercastLoc=gl.getUniformLocation(heavens,'overcast');
