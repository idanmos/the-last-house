 const main=prog(`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 uv;
 layout(location=2) in vec3 color;
 layout(location=3) in vec4 mat;
 uniform vec3 eye;
 uniform float tm,windGust;
 uniform vec4 ang;
 uniform vec2 fov;
 out vec3 world,albedo,shading;
 out vec2 coords;
 flat out vec2 material;
 void main(){
   vec3 a=pos-eye;
   if(mat.x==7.)a.y+=.021*sin(2.2*pos.x+1.3*pos.z-2.84*tm)+.012*sin(3.7*pos.z-1.37*pos.x-3.71*tm)+.007*sin(5.21*pos.x-4.23*tm+sin(pos.z));
   if(mat.x==18.||(mat.x>=24.&&mat.x<=25.)){
     float flex=mat.x==18.?.053:.115*clamp(1.-uv.y,0.,1.);
     float gust=windGust;
     float gain=flex*gust*(.93+.47*sin(tm*1.4-pos.x*.18-pos.z*.12));
     a.x+=gain*(sin(tm*2.1+pos.x*.8+pos.z+pos.y*.45)+.64);
     a.z+=gain*.37*sin(3.7*tm+.42*pos.x+pos.z);
   }
   if((mat.x==26.||mat.x==27.)&&pos.y>2.2&&mat.z>0.){
     float wave=.022*sin(tm*2.4+pos.x*1.15+pos.z*.92)*(.65+.35*sin(tm*.75+pos.z*.25));
     a.y+=wave;a.x+=wave*.45;
   }
   float f=a.x*ang.x-a.z*ang.y;
   float z=f*ang.w+a.y*ang.z;
   gl_Position=vec4((a.x*ang.y+a.z*ang.x)/fov.x,(a.y*ang.w-f*ang.z)/fov.y,1.000102*z-.15,z);
   // The two-component actor attribute has z=0. Static normal Y is
   // biased into [1,253] so we can share both draw programs.
   bool surfaceMesh=mat.z>0.;
   int n=surfaceMesh?((int(mat.y)<<16)|(int(mat.z)<<8)|int(mat.w)):int(mat.y);
   shading=(vec3(float(n>>16),float((n>>8)&255),float(n&255))-127.)/126.;
   albedo=surfaceMesh?color*1.3125:color;world=pos;coords=uv;material=vec2(mat.x,float(n));
 }`,`
 precision highp int;
 precision highp sampler2DArray;
 uniform sampler2DArray tex;
 uniform highp sampler2DShadow globalDepth;
 uniform sampler2D lamps;
 uniform sampler2D sk;
 uniform highp sampler2DShadow closeDepth,actorDepth;
 uniform vec3 focusPoint;
 uniform vec3 nearField;
 uniform vec3 env,beamSun,fogCol,solar,eye;
 uniform vec4 shadowMeta;
 uniform vec2 tilt,lampOsc;
 uniform float fire;
 uniform float tm;
 uniform float wetness;
 in vec3 world,albedo,shading;
 in vec2 coords;
 flat in vec2 material;
 out vec4 pixel;
 float pcfSoft(highp sampler2DShadow sm,vec2 uv,float ref,vec2 texel){
   float ang=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853;
   float ca=cos(ang),sa=sin(ang);
   mat2 rot=mat2(ca,-sa,sa,ca);
   float sum=texture(sm,vec3(uv+rot*vec2(-.58,.32)*texel,ref));
   sum+=texture(sm,vec3(uv+rot*vec2(.64,.44)*texel,ref));
   sum+=texture(sm,vec3(uv+rot*vec2(.28,-.72)*texel,ref));
   sum+=texture(sm,vec3(uv+rot*vec2(-.74,-.48)*texel,ref));
   return sum*.25;
 }
 vec3 filmicGrade(vec3 x){
   vec3 c=max(x,vec3(0.));
   vec3 aces=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
   vec3 graded=mix(c/(1.+max(c-.84,vec3(0.))*.69),pow(clamp(aces,0.,1.),vec3(.86)),.66);
   float luma=dot(graded,vec3(.299,.587,.114));
   // Subtle Mediterranean split-tone: cool slate shadows, warm golden sunlit highlights
   vec3 shadowCool=vec3(.95,.98,1.05);
   vec3 highWarm=vec3(1.04,1.00,.94);
   graded*=mix(shadowCool,highWarm,smoothstep(.15,.78,luma));
   return clamp(mix(vec3(luma),graded,1.09),0.,1.);
 }
 void main(){
   float id=material.x;
   vec2 uv=coords;
   if(id==7.)uv+=vec2(.045,.0225)*tm;
   vec3 surface=texture(tex,vec3(uv,id)).rgb;
   float stone=surface.r;
   if(id>=24.&&id<=25.){if(stone<(id==24.?.286:.174))discard;stone=.574+stone*.445;}
   vec3 rgb=albedo*(id>=33.?surface:vec3(stone))*(1./216.);
   vec3 toEyeVec=eye-world;
   float radius=length(toEyeVec);
   vec3 vpos=toEyeVec/max(radius,1e-5);
   bool mineral=(id>=1.&&id<=5.)||id==8.||id==9.||id==19.;
   if(id==14.){
     // Procedural animated blackbody flame with organic licking tongues
     vec3 fp=world*6.5;
     float flow=tm*8.8;
     float n1=sin(fp.x*1.7+fp.y*2.1-flow)*cos(fp.z*1.9-fp.y*1.4+flow*.73);
     float n2=sin(fp.x*3.9-fp.z*3.3+fp.y*4.6-flow*1.65)*.5;
     float turb=(n1+n2)*.33+.5;
     float core=clamp(dot(albedo/255.,vec3(.25,.55,.20)),0.,1.);
     float heat=clamp(core*1.15+(turb-.45)*.72+(stone-.5)*.35,0.,1.35);
     if(heat<.18)discard;
     vec3 cDeep=vec3(.78,.11,.015);
     vec3 cMid=vec3(1.28,.48,.05);
     vec3 cHot=vec3(1.58,1.38,.86);
     vec3 fcol=mix(cDeep,cMid,smoothstep(.18,.68,heat));
     fcol=mix(fcol,cHot,smoothstep(.64,1.18,heat));
     pixel=vec4(fcol,1.);return;
   }
   if(id==15.){
     vec2 p2=uv*2.-1.;
     float r=length(p2);
     if(r>=1.)discard;
     if(albedo.b>albedo.r*.92){
       // Sunlit rising altar & oven smoke plume
       float sw=sin(p2.x*4.2+tm*1.4+world.y*.9)*cos(p2.y*3.8-tm*1.9+world.x*.7);
       float wisp=pow(max(0.,1.-r),1.85)*(.68+.32*sw);
       vec3 scol=mix(env*.55,beamSun*.52+env*.45,.55);
       pixel=vec4(scol*wisp*(albedo.b/255.)*.42,1.);return;
     }
     // Additive dancing volumetric fire halo
     float ang=atan(p2.y,p2.x);
     float flick=.86+.14*sin(tm*11.3+world.x*3.1+world.z*2.7)+.08*sin(ang*4.-tm*6.4+p2.y*5.);
     float fall=pow(max(0.,1.-r),2.35)*flick;
     vec3 hcol=mix(vec3(.95,.32,.04),vec3(1.35,.88,.36),pow(max(0.,1.-r),2.2));
     pixel=vec4(hcol*fall*(dot(albedo/255.,vec3(.4,.4,.2))*1.15+.18),1.);return;
   }
   int n=int(material.y);
   vec3 normal=(vec3(float(n>>16),float((n>>8)&255),float(n&255))-127.)/126.;
   if((id>=21.&&id<=23.)||id>=26.)normal=normalize(shading+vec3(.00001));
   vec3 geo=normal;
   // Reconstruct the bump direction in the actual UV frame.
   bool crafted=id>=26.||id==21.||id==22.||id==6.;
   vec3 dWdx=vec3(0.),dWdy=vec3(0.);
   bool hasDeriv=false;
   if((mineral||crafted)&&id<33.&&radius<26.){
     dWdx=dFdx(world);dWdy=dFdy(world);hasDeriv=true;
     vec2 U=dFdx(uv),V=dFdy(uv);
     vec3 S=cross(dWdy,normal),T=cross(normal,dWdx);
     vec3 du=S*U.x+T*V.x,dv=S*U.y+T*V.y;
     float lengthUV=max(dot(du,du),dot(dv,dv));
     float relief=(id==28.?.88:mineral?.56:id==27.?.76:.29)*(1.-smoothstep(6.,26.,radius));
     if(lengthUV>1e-19)normal=normalize(normal-(du*(surface.g-.502)+dv*(surface.b-.502))*relief*sign(dot(dWdx,S))*inversesqrt(lengthUV));
   }
   if(mineral){
     float mottle=texture(tex,vec3(uv*.181,13.)).r;
     float micro=texture(tex,vec3(uv*6.132,8.)).r;
     if(radius<59.){
       float grain=stone+.286*micro;
       if(!hasDeriv){dWdx=dFdx(world);dWdy=dFdy(world);}
       vec3 r1=cross(dWdy,normal),r2=cross(normal,dWdx);
       float det=dot(dWdx,r1);
       float bump=(id==9.?.006:id==3.?.026:id==4.?.009:.013)*(1.-smoothstep(11.,59.,radius));
       vec3 grad=(dFdx(grain)*r1+dFdy(grain)*r2)*sign(det);
       normal=normalize(normal-bump*grad/max(abs(det),.0000003));
     }
     float mottling=(mottle-.5)*(id==8.?.4:.125);
     rgb*=1.+mottling+.19*(micro-.82);
     rgb+=vec3(.035,.007,-.031)*mottling;
     float soil=texture(tex,vec3((world.xz+vec2(.1,1.07)*world.y)*.075,13.)).r;
     rgb*=1.+(soil-.48)*(id==8.||id==19.?.49:.25)*vec3(.69,.87,1.13);
     if(id==8.||id==19.){
       float steep=1.-clamp(normal.y,0.,1.);
       float patchN=texture(tex,vec3(world.xz*.021,13.)).r;
       float close22=radius<22.?(1.-smoothstep(3.5,22.,radius)):0.;
       float peb=close22>0.?(sin(world.x*39.+world.z*43.)*cos(world.z*35.-world.x*31.))*close22:0.;
       if(id==19.){
         float rut=pow(.5+.5*sin((world.x*.72+world.z*.41)*1.9+soil*2.4),1.6);
         vec3 dustTint=mix(vec3(.88,.80,.66),vec3(.64,.53,.39),rut*.62);
         rgb=mix(rgb,rgb*dustTint*1.26,.40);
         if(close22>0.){
           float grit=smoothstep(.65,.95,peb+.5)*close22;
           rgb=mix(rgb,vec3(.92,.88,.78)*dot(rgb,vec3(.34,.34,.32))*1.28,grit*.28);
           rgb*=1.+.068*peb;
         }
       }else{
         float strata=.5+.5*sin(world.y*2.8+sin(world.x*.09+world.z*.08)*2.4+soil*2.1);
         float fissure=steep>.05?smoothstep(.82,.98,abs(sin(world.x*1.7-world.z*1.3+soil*3.)))*steep:0.;
         vec3 chalkRock=vec3(.90,.85,.74)*(.84+.24*strata)*(1.-.26*fissure);
         vec3 terraRossa=vec3(.55,.39,.27);
         float scrub=smoothstep(.42,.74,patchN)*smoothstep(.38,.05,steep);
         vec3 maquis=mix(vec3(.60,.56,.34),vec3(.28,.38,.20),smoothstep(.48,.82,soil));
         rgb=mix(rgb,rgb*mix(vec3(1.),terraRossa*1.68,.35),smoothstep(.35,.75,1.-patchN)*.48);
         rgb=mix(rgb,mix(rgb,maquis*.94,.48),scrub*.70);
         rgb=mix(rgb,chalkRock*dot(rgb,vec3(.33,.34,.33))*1.36,smoothstep(.22,.62,steep)*.64);
         if(close22>0.){
           if(steep<.22&&close22>.15){
             float fleck=fract(sin(dot(floor(world.xz*4.5),vec2(127.1,311.7)))*43758.5453);
             if(fleck>.965)rgb=mix(rgb,vec3(.88,.76,.40),close22*.32);
           }
           rgb*=1.+.056*peb;
         }
       }
     }else if((id==1.||id==4.)&&normal.y>.75&&radius<24.){
       float slab=fract(sin(dot(floor(world.xz*1.15),vec2(41.3,289.1)))*43758.5453);
       rgb*=mix(.95,1.05,slab);
       rgb=mix(rgb,rgb*vec3(1.06,.98,.85),.18*(1.-smoothstep(.32,.64,stone)));
     }
     if(id==1.||id==2.||id==3.)rgb*=1.-.078*(1.-smoothstep(.48,.78,stone));
     float wallVert=1.-abs(normal.y);
     if(radius<26.){
       float closeMask=1.-smoothstep(4.,26.,radius);
       float fineChisel=sin(world.x*29.+world.z*23.)*cos(world.y*31.-world.x*17.);
       rgb*=1.+.028*fineChisel*closeMask;
       rgb*=1.-.095*(1.-smoothstep(.26,.68,stone))*wallVert*closeMask;
     }
     if(radius<72.&&wallVert>.02){
       float baseWeather=smoothstep(1.9,0.,fract(world.y*.12)*8.33)*wallVert*(1.-smoothstep(18.,72.,radius));
       rgb=mix(rgb,rgb*vec3(.88,.84,.78),baseWeather*.16);
     }
   }else if(id==29.)rgb=mix(rgb*.91,vec3(.154,.27,.216),.53*(1.-smoothstep(.57,.72,stone)));
   else if(id==31.)rgb=mix(rgb*.59,vec3(1.,.739,.389)*clamp(albedo.g/117.,.58,1.),smoothstep(.69,.92,stone));
   else if(id==6.&&radius<28.){
     float closeB=1.-smoothstep(4.,26.,radius);
     float barkGrain=sin(world.y*36.+sin(world.x*11.+world.z*11.)*3.4)*cos(world.x*22.-world.z*24.);
     float lichen=smoothstep(.65,.95,barkGrain)*closeB;
     rgb*=1.+.078*barkGrain*closeB;
     rgb=mix(rgb,rgb*vec3(1.08,1.10,1.04)+vec3(.04,.045,.038),lichen*.22);
   }
   if(id==18.||id==24.||id==25.){
     float edge=pow(max(0.,dot(-vpos,solar)),4.2);
     float leafFres=pow(1.-clamp(abs(dot(normal,vpos)),0.,1.),2.5);
     float dapple=.5+.5*sin(world.x*4.7+world.y*3.9)*cos(world.z*4.3-world.y*3.1);
     float crownAO=mix(.70,1.16,clamp(normal.y*.55+.55,0.,1.));
     if(id==18.){
       vec3 oliveSilver=vec3(.80,.86,.75);
       rgb*=crownAO*(vec3(.88,.96,.84)+vec3(.25,.21,.08)*edge+(.11*(dapple-.5)));
       rgb=mix(rgb,rgb*1.14+oliveSilver*.09,leafFres*.46);
     }else{
       float tipVar=fract(sin(dot(floor(world.xz*1.8),vec2(12.9898,78.233)))*43758.5453);
       float rootToTip=clamp(1.-uv.y,0.,1.);
       vec3 plantHue=mix(vec3(.72,.80,.64),mix(vec3(.92,1.02,.76),vec3(1.12,.98,.64),tipVar*.62),smoothstep(.08,.92,rootToTip));
       rgb*=crownAO*plantHue*(1.+.12*(dapple-.5))+vec3(.22,.19,.07)*edge;
       rgb=mix(rgb,rgb*1.08+vec3(.78,.82,.68)*.06,leafFres*.38);
     }
   }
   float sun=id==12.?0.:max(0.,dot(solar,normal));
   float visibility=1.;
   if(sun>0.){
    vec2 projBase=world.xz-world.y*tilt;
    vec2 gUv=(projBase+vec2(1120.,1110.))*(1.135/3072.);
    float gBias=(id==8.||id==19.)?.52:.30;
    float gRef=.5-(world.y+gBias)*(1./288.);
    visibility=texture(globalDepth,vec3(gUv,gRef));
    if(nearField.z>0.){
      vec2 toLight=projBase-nearField.xy;
      float center=max(abs(toLight.x),abs(toLight.y));
      if(center<36.){
        vec2 uvDepth=.5+toLight*(1./76.);
        float ref=.5-(world.y+.019+.085*(1.-max(0.,dot(geo,solar))))*(1./288.);
        float occ=pcfSoft(closeDepth,uvDepth,ref,vec2(shadowMeta.z));
        visibility=mix(occ,visibility,smoothstep(30.,36.,center));
      }
    }
    if(focusPoint.z>.5&&visibility>.001){
      vec2 proj=projBase-focusPoint.xy;
      float bound=max(abs(proj.x),abs(proj.y));
      if(bound<15.9){
        vec2 coord=.5+proj*(1./32.);
        float ref=.5-(world.y+.008+.029*(1.-max(0.,dot(geo,solar))))*(1./288.);
        float vis=pcfSoft(actorDepth,coord,ref,vec2(shadowMeta.w));
        visibility*=mix(vis,1.,smoothstep(13.,15.9,bound));
      }
    }
    if(visibility>.001){
      float cloudSh=1.-.18*(.5+.5*sin(world.x*.011+tm*.045)*cos(world.z*.009-tm*.032))*(1.-wetness*.4);
      sun*=visibility*cloudSh;
    }else sun=0.;
   }
   float local=world.z<0.&&world.z> -27.4&&abs(world.x)<4.4?1.:fire;
   float power=0.;
   if(local>.001){
     vec4 L=texture(lamps,(world.xz+vec2(975.,996.))*(.51/1024.));
     float distanceY=world.y-(204.*L.g-112.);
     power=local*L.r*(1.+dot(L.ba-.498,lampOsc)*.13)/(1.+.056*distanceY*distanceY);
   }
   float hemiT=clamp(normal.y*.5+.5,0.,1.);
    vec3 skyAmb=env*vec3(.85,.97,1.17);
    float bounceSun=max(0.,dot(normal,-solar))*.38+.62;
    vec3 groundAmb=env*vec3(1.18,.92,.66)*(.73+.16*bounceSun*max(solar.y,0.));
    vec3 hemiEnv=mix(groundAmb,skyAmb,hemiT);
    float crevice=mineral?mix(.82,1.04,smoothstep(.18,.82,stone)):1.;
    rgb*=(hemiEnv*(id==12.?1.12:crevice)+sun*beamSun+power*vec3(1.32,.58,.13));
   if(id==7.){
     vec3 v=vpos;
     rgb=albedo*.0042*(env+sun*beamSun)*(.94+.18*(stone-.76));
     float a=cos(2.4*world.x+1.5*world.z-2.9*tm),b=cos(3.9*world.z-1.6*world.x-3.6*tm);
     float c2=sin(6.4*world.x-5.1*world.z+tm*3.1);
     float chop=sin(9.4*world.z-6.2*world.x+tm*2.4+.55*a);
     float cap=sin(19.5*world.x+16.2*world.z-tm*4.6)*cos(15.8*world.z-18.1*world.x+tm*3.9);
     vec3 N=normalize(vec3(-.052*a+.022*b+.018*c2+.034*chop+.018*cap,1.,-.032*a-.048*b-.016*c2+.046*chop-.016*cap)+vec3(.13,0.,.095)*(stone-.68));
     vec3 skyRay=reflect(-v,N);
     float NdotVw=max(0.,dot(v,N));
     float fr=.18+.78*pow(1.-NdotVw,3.6);
     rgb=mix(rgb,rgb*vec3(.78,.94,1.06),.24*(1.-fr));
     vec3 refl=texture(sk,vec2(.5+atan(skyRay.x,skyRay.z)*(1./6.2831853),clamp(skyRay.y,.004,.998))).rgb;
     float glint=0.;
     if(visibility>.001){
       float sr=max(dot(skyRay,solar),0.);
       if(sr>.3)glint=pow(sr,160.)*1.48+pow(sr,28.)*.16;
       float ca1=.5+.5*cos(4.5*world.z+1.8*world.x+a+b+tm*1.7);
       float ca2=.5+.5*sin(5.2*world.x-3.4*world.z+c2-tm*1.9);
       rgb+=vec3(.11,.15,.12)*pow(ca1*ca2,3.5)*NdotVw*beamSun*visibility;
     }
     float foam=smoothstep(.82,.98,stone)*(.18+.12*c2);
     rgb=mix(rgb,refl,fr)+glint*beamSun*visibility+vec3(.85,.92,.96)*foam*(env.r+beamSun.r*.4);
   }
   else if(id==16.){float wf=.84+.16*sin(tm*7.3+world.x*1.9+world.z*2.3)+.08*sin(tm*13.7+world.y*4.1);rgb+=fire*wf*vec3(.92,.50,.14);}
   else if(id==9.){
     vec3 halfDir=normalize(vpos+solar);
     float NdotH=max(0.,dot(normal,halfDir));
     float NdotV=max(.001,abs(dot(normal,vpos)));
     float rough=clamp(.24+.18*(1.-stone),.16,.44);
     float r2=rough*rough,a2=r2*r2;
     float denom=NdotH*NdotH*(a2-1.)+1.;
     float ggx=a2/(3.14159*denom*denom+.0001);
     float omv=1.-NdotV,omv2=omv*omv,omv3=omv2*omv;
     vec3 F0=vec3(1.,.78,.34);
     vec3 fresnel=F0+(1.-F0)*(omv3*omv2);
     vec3 ray=reflect(-vpos,normal);
     vec3 lightSky=textureLod(sk,vec2(.5+atan(ray.x,ray.z)*(1./6.2831853),max(.003,ray.y)),0.).rgb;
     float facing=smoothstep(-.145,.115,ray.y+(stone-.79)*.26);
     vec3 glimmer=mix(vec3(.42,.30,.18)*env,lightSky,facing);
     rgb=rgb*.82+.38*glimmer*fresnel+env*vec3(.14,.09,.022);
     rgb.r*=1.06;
     rgb+=fresnel*(sun*min(ggx*.18,1.45)+omv3*.22)*beamSun;
   }else if(id==4.||id==1.){
     float pf1=1.-max(0.,dot(normal,vpos)),pf2=pf1*pf1;
     float pFres=(pf2*pf2)*smoothstep(.55,.95,normal.y);
     rgb+=pFres*.075*env*vec3(.96,.98,1.04);
     if(visibility>.001&&sun>0.){
       float pSpec=pow(max(dot(normal,normalize(vpos+solar)),0.),id==4.?48.:30.);
       rgb+=pSpec*(id==4.?.155:.115)*beamSun*visibility;
     }
   }
   float fog=clamp((1.-12.*gl_FragCoord.w)*.00112/(gl_FragCoord.w+.00063),0.,.99);
   if(wetness>.02&&(mineral||id==6.)){
     float upMask=smoothstep(.55,.92,normal.y);
     float puddle=smoothstep(.42,.78,sin(world.x*.37+sin(world.z*.29))*.5+.5)*upMask*wetness;
     rgb*=1.-.22*wetness*upMask;
     vec3 wRef=reflect(-vpos,normalize(normal+vec3(sin(world.x*9.+tm*6.)*.015,0.,cos(world.z*9.-tm*5.)*.015)*puddle));
     float wSpec=pow(max(dot(wRef,solar),0.),72.)*visibility;
     vec3 wSky=texture(sk,vec2(.5+atan(wRef.x,wRef.z)/6.2831853,clamp(wRef.y,.01,.99))).rgb;
     rgb=mix(rgb,wSky*.92,puddle*.38)+wSpec*beamSun*(.28+.45*puddle);
   }
   if(id==22.||id==23.){
     float fuzz=pow(1.-clamp(abs(dot(normal,vpos)),0.,1.),2.8);
     if(id==23.&&radius<14.){
       float weave=(.5+.5*sin(uv.x*180.)*sin(uv.y*180.))*(1.-smoothstep(2.5,14.,radius));
       rgb*=1.+(weave-.5)*.065;
     }else if(id==23.)rgb*=.9675;
     rgb+=env*fuzz*vec3(.15,.105,.072);
     if(visibility>.001){
       float silk=pow(max(0.,dot(normal,normalize(vpos+solar))),id==22.?26.:18.);
       float nds=dot(normal,solar);
       float wrap=max(0.,(nds+.45)*(1./1.45));
       rgb+=beamSun*visibility*silk*(id==22.?.24:.085)+vec3(.062,.024,.014)*wrap*(1.-max(0.,nds))*visibility;
     }
   }
   if(crafted){
     float e1=1.-clamp(abs(dot(vpos,normal)),0.,1.),edge=e1*e1*e1;
     vec3 hue=id==29.?vec3(1.,.79,.49):vec3(1.,.963,.88);
     vec3 cAdd=env*edge*((id==21.||id==31.)?.116:.049);
     if(visibility>.001){
       float shine=max(0.,dot(normal,normalize(vpos+solar)));
       float spec=(id==33.||id==34.)?.194:id==29.?.59:id==30.?.146:id==26.?.078:id==32.?.119:.019;
       cAdd+=beamSun*visibility*pow(shine,id==29.?39.:19.)*spec;
     }
     rgb+=hue*cAdd;
   }else if(id==25.||id==24.||id==18.){
     float backSun=max(0.,dot(-vpos,solar));
     rgb+=albedo*(1./255.)*vec3(.95,.92,.48)*beamSun*(.34*max(0.,-dot(solar,normal))+.24*(backSun*backSun*backSun))*visibility;
   }
   float valleyMist=smoothstep(24.,-38.,world.y)*smoothstep(45.,280.,radius)*.18;
   fog=clamp(fog*1.12+.040*smoothstep(18.,107.,radius)*(1.-smoothstep(-9.,44.,world.y-eye.y))+valleyMist,0.,.985);
   float airDot=max(0.,dot(-vpos,solar));
   if(airDot>.05){
     float air=pow(airDot,6.5);
     float goldenHour=smoothstep(.42,.04,solar.y)*step(-.05,solar.y);
     rgb+=beamSun*(.085+.095*goldenHour)*air*(.45+fog*1.15);
   }
   rgb=filmicGrade(rgb);
   pixel=vec4(mix(rgb,fogCol,fog),1.);
 }`);
