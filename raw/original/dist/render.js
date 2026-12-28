'use strict';
let field,sky;

let liveShadows=false,uploadMaterials=null;
function software(canvas,occlusion=true){
 // A compact sun-space height map for actors keeps the paving and
 // individual steps visible underneath their moving shadows.
 liveShadows=true;
 const atlasSize=640,atlasDensity=25,shadowPixels=new Uint16Array(atlasSize*atlasSize);
 let shadowX=0,shadowZ=0;
 const ctx=canvas.getContext('2d',{alpha:false}),near=.075;
 let W,H,F,frame,pixels,depth,time,cam,cloudOffset=0;
 // Conservative occlusion for the CPU path. Depth only increases within
 // a frame. A cached tile minimum stays a lower bound after later draws.
 let tiles,tilesWide,wind,sw,cw,lum,depthTest;
 function covered(o){
   const {x,y,z,si,co,sp,cp}=cam;
   const a=o.cx-x,b=o.cy-y,c=o.cz-z;
   const f=a*si-c*co,d=f*cp+b*sp,r=o.rx*abs(si)+o.rz*abs(co);
   const rd=r*abs(cp)+o.ry*abs(sp),front=d-rd;
   if(front<=near)return false;
   const u=a*co+c*si,v=f*sp-b*cp;
   const ru=o.rx*abs(co)+o.rz*abs(si),rv=r*abs(sp)+o.ry*abs(cp);
   const nearScale=F/front,farScale=F/(d+rd);
   const x0=max(0,floor(W*.5+(u-ru)*(u<ru?nearScale:farScale)));
   const x1=min(W-1,ceil(W*.5+(u+ru)*(u> -ru?nearScale:farScale)));
   const y0=max(0,floor(H*.5+(v-rv)*(v<rv?nearScale:farScale)));
   const y1=min(H-1,ceil(H*.5+(v+rv)*(v> -rv?nearScale:farScale)));
   if(x0>x1||y0>y1)return true;
   const limit=1.00002/front;
   if(depth[((y0+y1)>>1)*W+((x0+x1)>>1)]<limit)return false;
   for(let ty=y0>>3;ty<=y1>>3;ty++){
     for(let tx=x0>>3;tx<=x1>>3;tx++){
       const id=ty*tilesWide+tx;
       if(tiles[id]>=limit)continue;
       let least=Infinity;
       const xEnd=min(W,tx*8+8),yEnd=min(H,ty*8+8);
       for(let yy=ty*8;yy<yEnd;yy++){
         for(let xx=tx*8,j=yy*W+xx;xx<xEnd;xx++,j++){
           const q=depth[j];if(q<limit)return false;
           if(q<least)least=q
         }
       }
       tiles[id]=least
     }
   }
   return true
 }
 function background(){
  const {si,co,sp,cp}=cam;
  for(let y=0;y<H;y++){
   let p=(H*.5-y)/F,v=cp*p+sp,f=cp-sp*p;
   if(v<-.1){pixels.fill(sky[0],y*W,y*W+W);continue}
   let a,b;
   for(let x=0;x<=W+8;x+=8){
    let u=(x-W*.5)/F,len=sqrt(1+p*p+u*u);
    let na=512+atan2(u*co+f*si,u*si-f*co)*162.975+cloudOffset;
    let nb=max(0,v/len*255);
    if(x>0){
      let dx=na-a;if(dx>512)dx-=1024;else if(dx< -512)dx+=1024;
      let k=y*W+x-8,j2=min(8,W-x+8);for(let j=0;j<j2;j++)pixels[k+j]=sky[((b+(nb-b)*j*.125)|0)*1024+(floor(a+dx*j*.125)&1023)]
    }a=na;b=nb;
   }
  }
 }
 // Interpolate attributes divided by view depth, including the light-space coordinates.
 let P=Array.from({length:6},()=>new Float64Array(9));
 function clip(a,b,o){let t=(near-a[2])/(b[2]-a[2]);for(let i=0;i<9;i++)o[i]=mix(a[i],b[i],t);o[2]=near;return o}
 function tri(A,B,C,v,idx){
   let ia=1/A[2],ib=1/B[2],ic=1/C[2];
   let ax=W*.5+F*A[0]*ia,ay=H*.5-F*A[1]*ia,bx=W*.5+F*B[0]*ib,by=H*.5-F*B[1]*ib,cx=W*.5+F*C[0]*ic,cy=H*.5-F*C[1]*ic;
   let x1=bx-ax,x2=cx-ax,y1=by-ay,y2=cy-ay,D=x1*y2-x2*y1;
   if(abs(D)<.18||min(ax,bx,cx)>=W||max(ax,bx,cx)<0)return;
   let top=max(0,ceil(min(ay,by,cy))),bot=min(H-1,floor(max(ay,by,cy)));
   if(top>bot)return;
   // Only reject when every sample in the small screen rectangle is nearer.
   if(depthTest&&bot-top<13){
     const left=max(0,ceil(min(ax,bx,cx))),right=min(W-1,floor(max(ax,bx,cx)));
     if(right-left<13){
       if(left>right)return;
       const limit=1.00002*max(ia,ib,ic);
       if(depth[top*W+left]>limit){
         let hidden=true;
         outer: for(let y=top;y<=bot;y++)for(let j=y*W+left,e=y*W+right;j<=e;j++){
           if(depth[j]<limit){hidden=false;break outer}
         }
         if(hidden)return
       }
     }
   }
   let l=y2/D,m=-y1/D,o=-x2/D,q=x1/D;
   let z1=(ib-ia)*l+(ic-ia)*m,z2=(ib-ia)*o+(ic-ia)*q;
   let u0=A[3]*ia,uB=B[3]*ib-u0,uC=C[3]*ic-u0,ux=uB*l+uC*m,uy=uB*o+uC*q;
   let v0=A[4]*ia,vB=B[4]*ib-v0,vC=C[4]*ic-v0,vx=vB*l+vC*m,vy=vB*o+vC*q;
   let s0=A[5]*ia,sB=B[5]*ib-s0,sC=C[5]*ic-s0,sx=sB*l+sC*m,sy=sB*o+sC*q;
   let t0=A[6]*ia,tB=B[6]*ib-t0,tC=C[6]*ic-t0,tx=tB*l+tC*m,ty=tB*o+tC*q;
   let h0=A[7]*ia,hB=B[7]*ib-h0,hC=C[7]*ic-h0,hx=hB*l+hC*m,hy=hB*o+hC*q;
   let ao0=A[8]*ia,aoB=B[8]*ib-ao0,aoC=C[8]*ic-ao0,aoX=aoB*l+aoC*m,aoY=aoB*o+aoC*q;
   let tex=v[idx+8]|0,packed=v[idx+9]|0,shadow=tex===12,glow=tex===15;
   const [nx,ny,nz]=light.sun, [sr,sg,sb]=light.direct,[fr,fg,fb]=light.haze,[ar,ag,ab0]=light.ambient;
   let sun=shadow?0:max(0,(((packed>>16)-127)*nx+((packed>>8&255)-127)*ny+((packed&255)-127)*nz)/126);
   if(tex===22||tex===23||tex===26||tex>=33){
     let u=0;
     for(let j=idx;j<=idx+20;j+=10){let q=v[j+9]|0;u+=((q>>16)-127)*nx+((q>>8&255)-127)*ny+((q&255)-127)*nz}
     sun=max(0,u/378)
   }
   let windowLight=tex===16?light.flame:0;

   let r=(v[idx+5]+v[idx+15]+v[idx+25])/648,g=(v[idx+6]+v[idx+16]+v[idx+26])/648,b=(v[idx+7]+v[idx+17]+v[idx+27])/648;
   let shade=tex===9?1.095:1,flash=0,grazing=0;
   let avgLight=1/max(.1,(A[8]+B[8]+C[8])/3);
   let goldBounce=0;
   if(tex===9){
     let u=cam.x-v[idx],v1=cam.y-v[idx+1],w=cam.z-v[idx+2],len=hypot(u,v1,w)||1;
     u/=len;v1/=len;w/=len;
     let dot=(((packed>>16)-127)*u+((packed>>8&255)-127)*v1+((packed&255)-127)*w)/126;
     flash=pow(clamp((dot+sun)/(hypot(u+nx,v1+ny,w+nz)||1),0,1),18);
     grazing=pow(max(0,1-abs(dot)),3)*.19;
     let ry=2*dot*((packed>>8&255)-127)/126-v1;
     goldBounce=(.082+.178*smooth(-.086,.125,ry)+.16*Math.exp(-abs(ry)*9))*ar
   }
   let wavy=tex===7?time*.045:0;
   let mip=clamp(floor(Math.log2((glow?1:220)*min(A[2],B[2],C[2])/(F*Tsize[tex]))),0,7),N=256>>mip,mask=N-1,mat=textures[tex][mip],rgbTex=tex>=33?waresRGB[tex][mip]:null;
   for(let y=top;y<=bot;y++){
    let ab=(y>=ay)!=(y>=by),ac=(y>=ay)!=(y>=cy);
    if(!ab&&!ac)continue;
    let t=ab?ax+(y-ay)*x1/y1:bx+(y-by)*(cx-bx)/(cy-by),s=ac?ax+(y-ay)*x2/y2:bx+(y-by)*(cx-bx)/(cy-by);
    let x=max(0,ceil(min(t,s))),end=min(W-1,floor(max(t,s)));if(x>end)continue;
    let dx=x-ax,dy=y-ay,j=y*W+x;
    let z=ia+dx*z1+dy*z2,u=u0+dx*ux+dy*uy,vv=v0+dx*vx+dy*vy;
    let p=s0+dx*sx+dy*sy,k=t0+dx*tx+dy*ty,h=h0+dx*hx+dy*hy;
    let ao=ao0+dx*aoX+dy*aoY;
    for(;x<=end;x++,j++,ao+=aoX,z+=z1,u+=ux,vv+=vx,p+=sx,k+=tx,h+=hx){
     if(depth[j]>=z)continue;
     let d=1/z,sample=(floor((u*d+wavy)*N)&mask)+(floor((vv*d+wavy*.5)*N)&mask)*N,c=mat[sample];
     if(tex>=24&&tex<=25){if(c<(tex===24?78:47))continue;c=148+c*.41}
     if(!glow)depth[j]=z;
     if(glow){
       let v=pixels[j];pixels[j]=0xff000000|(min(255,(v>>16&255)+b*c)|0)<<16|(min(255,(v>>8&255)+g*c)|0)<<8|(min(255,(v&255)+r*c)|0);
       continue
     }
     if(tex===14){pixels[j]=0xff000000|(min(255,b*c)|0)<<16|(min(255,g*c)|0)<<8|(min(255,r*c)|0);continue}
     let illum=sun;
     c*=clamp(ao*d*avgLight,.44,1.75);
     if(tex===7)c=201+(c-201)*.29;
     if(sun>0&&tex!==12){
       let a=(p*d+.5)|0,b=(k*d+.5)|0;
       if(a>=1&&b>=1&&a<SM-1&&b<SM-1){
         let i=b*SM+a,H=h*d+(tex===8||tex===19?134:77);
         if(d>75){if(field[i]>H)illum=0}
         else{
           let du=p*d-a,dv=k*d-b;
           let m=du<0?-1:1,n=dv<0?-SM:SM;
           let f=abs(du),g=abs(dv);
           illum*=mix(mix(+(field[i]<=H),+(field[i+m]<=H),f),mix(+(field[i+n]<=H),+(field[i+m+n]<=H),f),g)
         }
       }
     }
     if(illum>0&&d<26){
       let sx=p*d*(atlasDensity/SCALE)+shadowX,sz=k*d*(atlasDensity/SCALE)+shadowZ;
       if(sx>=1&&sz>=1&&sx<atlasSize-2&&sz<atlasSize-2){
         let ix=floor(sx),iz=floor(sz),at=iz*atlasSize+ix,y0=h*d+8+14*(1-sun);
         let blend=mix(mix(+(shadowPixels[at]>y0),+(shadowPixels[at+1]>y0),sx-ix),
           mix(+(shadowPixels[at+atlasSize]>y0),+(shadowPixels[at+atlasSize+1]>y0),sx-ix),sz-iz);
         illum*=1-.96*blend
       }
     }
     let fog=min(.99,max(0,(d-10)*.00152)/(1+d*.00079));
     let l=0;
     if(d<158){
       let yy=h*d/256-128,xx=p*d/SCALE-SHX+yy*SX,zz=k*d/SCALE-SHZ+yy*SZ;
       let U=floor((xx+975)*.51),V=floor((zz+996)*.51);
       if(U>=0&&U<1024&&V>=0&&V<1024){
        let key=(V*1024+U)*4,heat=lampMap[key];
        if(heat){
         let diff=yy-(lampMap[key+1]*.8-112);
         let local=zz<0&&zz> -27.4&&abs(xx)<4.4?1:lum;
         l=local*heat/255*(1+(lampMap[key+2]-127)*sw+(lampMap[key+3]-127)*cw)/(1+.056*diff*diff);
        }
       }
     }
     let shadowMix=shadow?1.12:1;
     let cr=r*c*(ar*shadowMix+sr*illum+1.25*l)*shade+205*windowLight,cg=g*c*(ag*shadowMix+sg*illum+.55*l)+117*windowLight,cb=b*c*(ab0*shadowMix+sb*illum+.115*l)+34*windowLight;
     if(rgbTex){cr*=rgbTex[sample*3]/216;cg*=rgbTex[sample*3+1]/216;cb*=rgbTex[sample*3+2]/216}
     if(tex===7){
      let U=u*d*5,V=vv*d*5;
      let noise=sin(2.2*U+1.3*V-2.84*time)+.65*cos(3.7*V-1.37*U-3.71*time)+.27*sin(8*V+time);
      let slope=clamp(abs(cam.y-(h*d/256-128))/d,.01,1);
      let reflect=clamp(.14+.71*(1-slope)**3+noise*.048,.08,.85);
      let gleam=pow(.5+.5*cos(4.2*V+1.1*U+1.04*noise+time*1.59),9)*slope*13*sr;
      cr+=gleam;cg+=gleam*1.27;cb+=gleam*.8;
      let shine=pow(max(0,noise*.51),12)*76*sr;
      cr=mix(cr,fr,reflect)+shine;cg=mix(cg,fg,reflect)+shine;cb=mix(cb,fb,reflect)+shine*.85
     }
     if(tex===9){
      let specular=255*(illum*flash*.83+grazing);
      let shine=goldBounce*(c/216)*255;
      cr+=specular*sr+shine;cg+=specular*sg*.86+shine*.79;cb+=specular*sb*.54+shine*.38
     }
     if(tex===31){
       let band=smooth(141,208,c);
       cr*=.61+band*.83;cg*=.61+band*1.48;cb*=.61+band*.93
     }
     if(cr>220)cr=220+45*(cr-220)/(45+cr-220);
     if(cg>220)cg=220+45*(cg-220)/(45+cg-220);
     if(cb>220)cb=220+45*(cb-220)/(45+cb-220);
     let R=min(255,cr+(fr-cr)*fog)|0,G=min(255,cg+(fg-cg)*fog)|0,Bb=min(255,cb+(fb-cb)*fog)|0;
     pixels[j]=0xff000000|Bb<<16|G<<8|R
    }
   }
 }
 // Expand at most one visible run if the graphics context is unavailable.
 let scratch;
 function drawCell(o){
   if(!o.bytes){geometry(o.v);return}
   const v=o.v,b=o.bytes,n=o.count*10;
   if(!scratch||scratch.length<n)scratch=new Float32Array(n);
   for(let k=0,i=0;k<n;k+=10,i+=7){
     for(let j=0;j<5;j++)scratch[k+j]=v[i+j];
     const m=4*i+20;
     scratch[k+5]=b[m]*1.3125;scratch[k+6]=b[m+1]*1.3125;scratch[k+7]=b[m+2]*1.3125;
     scratch[k+8]=b[m+4];scratch[k+9]=b[m+5]*65536+b[m+6]*256+b[m+7]
   }
   geometry(scratch.subarray(0,n))
 }
 function geometry(v){
  const {x,y,z,si,co,cp,sp,fw,fh}=cam;
  for(let i=0;i<v.length;i+=30){
   let mask=31,behind=0;
   for(let j=0,k=i;j<3;j++,k+=10){
    let a=v[k]-x,b=v[k+1]-y,c=v[k+2]-z,p=P[j],f=a*si-c*co;
    let dep=p[2]=f*cp+b*sp,u=p[0]=a*co+c*si,w=p[1]=b*cp-f*sp;
    if(v[k+8]===7)b+=wave(v[k],v[k+2],time);
    if(v[k+8]===18||(v[k+8]>=24&&v[k+8]<=25)){
      let flex=v[k+8]===18?.053:.115*clamp(1-v[k+4],0,1);
      let front=sin(time*1.4-v[k]*.18-v[k+2]*.12);
      let gain=flex*wind*(.93+.47*front);
      a+=gain*(sin(time*2.1+v[k]*.8+v[k+2]+v[k+1]*.45)+.64);
      c+=gain*.37*sin(3.7*time+.42*v[k]+v[k+2])
    }
    if(v[k+8]===7||v[k+8]===18||(v[k+8]>=24&&v[k+8]<=25)){f=a*si-c*co;dep=p[2]=f*cp+b*sp;u=p[0]=a*co+c*si;w=p[1]=b*cp-f*sp}
    mask&=(u< -dep*fw?1:0)|(u>dep*fw?2:0)|(w< -dep*fh?4:0)|(w>dep*fh?8:0)|(dep<near?16:0);
    if(dep<near)behind++;
   }
   if(mask)continue;
   for(let j=0,k=i;j<3;j++,k+=10){
    let p=P[j],h=v[k+1];p[3]=v[k+3];p[4]=v[k+4];
    p[5]=(v[k]-h*SX+SHX)*SCALE;p[6]=(v[k+2]-h*SZ+SHZ)*SCALE;p[7]=(h+128)*256;p[8]=v[k+5]+v[k+6]+v[k+7];
   }
   if(!behind)tri(P[0],P[1],P[2],v,i);
   else{
     let a=0;while((P[a][2]<near)!==(behind===1))a++;
     let A=P[a],B=P[(a+1)%3],C=P[(a+2)%3],D=clip(A,B,P[3]),E=clip(A,C,P[4]);
     if(behind===2)tri(A,D,E,v,i);else{tri(D,B,C,v,i);tri(D,C,E,v,i)}
   }
  }
 }
 return function(c,objects,actors,t){
  if(canvas.width!==W||canvas.height!==H){
   W=canvas.width;H=canvas.height;frame=ctx.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H);
   tilesWide=ceil(W/8);tiles=new Float32Array(tilesWide*ceil(H/8));
  }
  cam=c;F=H*.5/c.fh;time=t;cloudOffset=0;depth.fill(0);tiles.fill(0);background();
  // The open eastern hillside has little architectural occlusion.
  depthTest=occlusion&&objectClipping&&cam.z<145;
  wind=breeze(t);sw=sin(t*8)*.00051;cw=cos(t*8)*.00051;lum=light.flame;
  let x0=round((c.x-SX*c.y)*atlasDensity),z0=round((c.z-SZ*c.y)*atlasDensity);
  shadowX=atlasSize/2-x0-SHX*atlasDensity;shadowZ=atlasSize/2-z0-SHZ*atlasDensity;
  let v=actors.subarray(0,actors.opaque);
  shadowPixels.fill(0);
  const pass=makeShadowField(SX,SZ,[{v}],atlasSize,atlasDensity,(atlasSize/2-x0)/atlasDensity,(atlasSize/2-z0)/atlasDensity,shadowPixels);
  while(!pass.next().done){}
  geometry(v);for(let o of objects)if(!depthTest||!o.rx||!covered(o))drawCell(o);geometry(actors.subarray(actors.opaque));
  ctx.putImageData(frame,0,0)
 }
}
// Static surfaces keep exact positions, UVs and all 24 packed normal
// bits. Colour is quantized with 31% highlight headroom. The upload staging
// array is reused one cell at a time, leaving CPU fallback geometry intact
// until the entire buffer has been accepted.
const siteStride=28;
let staticMeshBytes=0;
// Store exact within-cell matches once. A hash collision only loses a
// reuse opportunity. Never weld across a UV seam, tint or normal split.
function indexSite(collection){
 let size=0;
 for(const c of collection.values()){c.start=size;c.count=c.v.length/10;size+=c.count}
 const indices=new Uint32Array(size),cache=new Int32Array(8192);
 let unique=0;
 for(const c of collection.values()){
   const data=new Uint32Array(c.v.buffer,c.v.byteOffset,c.v.length);
   c.vertexStart=unique;
   for(let i=0,k=c.start;i<data.length;i+=10,k++){
     const h=(Math.imul(data[i],73856093)^Math.imul(data[i+1],19349663)^Math.imul(data[i+2],83492791)^data[i+9])>>>19;
     const previous=cache[h]-1,off=(previous-c.start)*10;
     if(off>=0&&data[i]===data[off]&&data[i+1]===data[off+1]&&data[i+2]===data[off+2]&&
        data[i+3]===data[off+3]&&data[i+4]===data[off+4]&&data[i+5]===data[off+5]&&data[i+6]===data[off+6]&&
        data[i+7]===data[off+7]&&data[i+8]===data[off+8]&&data[i+9]===data[off+9]){
       indices[k]=indices[previous]
     }else{
       cache[h]=k+1;indices[k]=unique++
     }
   }
   c.vertexCount=unique-c.vertexStart
 }
 return {indices,unique}
}
function packSite(c,stage,indices){
 const v=c.v,bytes=c.vertexCount*siteStride;
 if(!stage||stage.byteLength<bytes)stage=new Uint8Array(bytes);
 const f=new Float32Array(stage.buffer);
 let next=c.vertexStart;
 for(let i=0,q=c.start;i<v.length;i+=10,q++){
   if(indices[q]!==next)continue;
   const n=next++-c.vertexStart,j=n*7,k=n*siteStride;
   f[j]=v[i];f[j+1]=v[i+1];f[j+2]=v[i+2];f[j+3]=v[i+3];f[j+4]=v[i+4];
   stage[k+20]=clamp(round(v[i+5]/1.3125),0,255);stage[k+21]=clamp(round(v[i+6]/1.3125),0,255);
   stage[k+22]=clamp(round(v[i+7]/1.3125),0,255);stage[k+23]=255;
   let normal=v[i+9]|0;
   stage[k+24]=v[i+8];stage[k+25]=normal>>16;stage[k+26]=normal>>8;stage[k+27]=normal
 }
 return stage
}
function hardware(gl){
 const vs='#version 300 es\nprecision highp float;\n';
 function shader(tp,code){
  let s=gl.createShader(tp);gl.shaderSource(s,vs+code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
 }
 function prog(v,f){
  let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 }
 const main=prog(`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 uv;
 layout(location=2) in vec3 color;
 layout(location=3) in vec4 mat;
 uniform vec3 eye;
 uniform float tm;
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
     float gust=.52+.26*sin(tm*.48)+.16*sin(tm*1.21+.61)+.06*cos(tm*3.1);
     float gain=flex*gust*(.93+.47*sin(tm*1.4-pos.x*.18-pos.z*.12));
     a.x+=gain*(sin(tm*2.1+pos.x*.8+pos.z+pos.y*.45)+.64);
     a.z+=gain*.37*sin(3.7*tm+.42*pos.x+pos.z);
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
 precision highp usampler2D;
 uniform sampler2DArray tex;
 uniform usampler2D lightMap;
 uniform sampler2D lamps;
 uniform sampler2D sk;
 uniform highp sampler2DShadow closeDepth,actorDepth;
 uniform vec3 focusPoint;
 uniform vec3 nearField;
 uniform vec3 env,beamSun,haze,solar,eye;
 uniform vec2 tilt;
 uniform float fire;
 uniform float tm;
 in vec3 world,albedo,shading;
 in vec2 coords;
 flat in vec2 material;
 out vec4 pixel;
 float testHeight(ivec2 p,float y){return float(float(texelFetch(lightMap,clamp(p,ivec2(0),textureSize(lightMap,0)-ivec2(1)),0).r)<=y);}
 void main(){
   float id=material.x;
   vec2 uv=coords;
   if(id==7.)uv+=vec2(.045,.0225)*tm;
   vec3 surface=texture(tex,vec3(uv,id)).rgb;
   float stone=surface.r;
   if(id>=24.&&id<=25.){if(stone<(id==24.?.286:.174))discard;stone=.574+stone*.445;}
   vec3 rgb=albedo*(id>=33.?surface:vec3(stone))/216.;
   float radius=length(world-eye);
   bool mineral=(id>=1.&&id<=5.)||id==8.||id==9.||id==19.;
   float mottle=texture(tex,vec3(uv*.181,13.)).r;
   float micro=texture(tex,vec3(uv*6.132,8.)).r;
   vec3 vpos=normalize(eye-world);
   if(id==14.||id==15.){pixel=vec4(rgb,1.);return;}
   int n=int(material.y);
   vec3 normal=(vec3(float(n>>16),float((n>>8)&255),float(n&255))-127.)/126.;
   if((id>=21.&&id<=23.)||id>=26.)normal=normalize(shading+vec3(.00001));
   vec3 geo=normal;
   // Reconstruct the bump direction in the actual UV frame.
   bool crafted=id>=26.||id==21.||id==22.||id==6.;
   if((mineral||crafted)&&id<33.&&radius<36.){
     vec3 X=dFdx(world),Y=dFdy(world);
     vec2 U=dFdx(uv),V=dFdy(uv);
     vec3 S=cross(Y,normal),T=cross(normal,X);
     vec3 du=S*U.x+T*V.x,dv=S*U.y+T*V.y;
     float lengthUV=max(dot(du,du),dot(dv,dv));
     float relief=(id==28.?.88:mineral?.56:id==27.?.76:.29)*(1.-smoothstep(7.,36.,radius));
     if(lengthUV>1e-19)normal=normalize(normal-(du*(surface.g-.502)+dv*(surface.b-.502))*relief*sign(dot(X,S))*inversesqrt(lengthUV));
   }
   if(mineral){
     float grain=stone+.286*micro;
     vec3 dx=dFdx(world),dy=dFdy(world);
     vec3 r1=cross(dy,normal),r2=cross(normal,dx);
     float det=dot(dx,r1);
     float bump=(id==9.?.006:id==3.?.026:id==4.?.009:.013)*(1.-smoothstep(11.,59.,radius));
     vec3 grad=(dFdx(grain)*r1+dFdy(grain)*r2)*sign(det);
     normal=normalize(normal-bump*grad/max(abs(det),.0000003));
     float mottling=(mottle-.5)*(id==8.?.4:.125);
     rgb*=1.+mottling+.19*(micro-.82);
     rgb+=vec3(.035,.007,-.031)*mottling;
     float soil=texture(tex,vec3((world.xz+vec2(.1,1.07)*world.y)*.075,13.)).r;
     rgb*=1.+(soil-.48)*(id==8.||id==19.?.49:.25)*vec3(.69,.87,1.13);
     if(id==1.||id==2.||id==3.)rgb*=1.-.078*(1.-smoothstep(.48,.78,stone));
   }
   if(id==29.)rgb=mix(rgb*.91,vec3(.154,.27,.216),.53*(1.-smoothstep(.57,.72,stone)));
   if(id==31.)rgb=mix(rgb*.59,vec3(1.,.739,.389)*clamp(albedo.g/117.,.58,1.),smoothstep(.69,.92,stone));
   if(id==18.||id==24.||id==25.){
     float edge=pow(max(0.,dot(-vpos,solar)),5.);
     rgb*=vec3(.91,.953,.889)+vec3(.22,.19,.076)*edge;
   }
   float sun=id==12.?0.:max(0.,dot(solar,normal));
   float visibility=1.;
   if(sun>0.){
    vec2 s=(world.xz-world.y*tilt+vec2(1120.,1110.))*(1.135*float(textureSize(lightMap,0).x)/3072.);
    ivec2 p=ivec2(floor(s));vec2 a=fract(s);
    float y=(world.y+128.)*256.+((id==8.||id==19.)?134.:77.);
    visibility=mix(mix(testHeight(p,y),testHeight(p+ivec2(1,0),y),a.x),mix(testHeight(p+ivec2(0,1),y),testHeight(p+ivec2(1),y),a.x),a.y);
   }
   vec2 toLight=world.xz-world.y*tilt-nearField.xy;
   float center=max(abs(toLight.x),abs(toLight.y));
   if(nearField.z>0.&&center<36.&&sun>0.){
     vec2 uvDepth=.5+toLight/76.;
     float ref=.5-(world.y+.019+.085*(1.-max(0.,dot(geo,solar))))/288.;
     vec2 texel=vec2(.61)/float(textureSize(closeDepth,0).x);
     float occ=texture(closeDepth,vec3(uvDepth+texel,ref))+
       texture(closeDepth,vec3(uvDepth-texel,ref))+
       texture(closeDepth,vec3(uvDepth+vec2(texel.x,-texel.y),ref))+
       texture(closeDepth,vec3(uvDepth+vec2(-texel.x,texel.y),ref));
     visibility=mix(occ*.25,visibility,smoothstep(30.,36.,center));
   }
   if(focusPoint.z>.5&&sun>0.){
     vec2 proj=world.xz-world.y*tilt-focusPoint.xy;
     float bound=max(abs(proj.x),abs(proj.y));
     if(bound<15.9){
       vec2 coord=.5+proj/32.;
       float ref=.5-(world.y+.008+.029*(1.-max(0.,dot(geo,solar))))/288.;
       vec2 delta=.59/vec2(textureSize(actorDepth,0));
       float vis=.25*(texture(actorDepth,vec3(coord+delta,ref))+texture(actorDepth,vec3(coord-delta,ref))
         +texture(actorDepth,vec3(coord+vec2(delta.x,-delta.y),ref))+texture(actorDepth,vec3(coord+vec2(-delta.x,delta.y),ref)));
       visibility*=mix(vis,1.,smoothstep(13.,15.9,bound));
     }
   }
   sun*=visibility;
   vec4 L=texture(lamps,(world.xz+vec2(975.,996.))*(.51/1024.));
   float distanceY=world.y-(204.*L.g-112.);
   float local=world.z<0.&&world.z> -27.4&&abs(world.x)<4.4?1.:fire;
   float power=local*L.r*(1.+dot(L.ba-.498,vec2(sin(tm*8.),cos(tm*8.)))*.13)/(1.+.056*distanceY*distanceY);
   rgb*=env*(id==12.?1.12:1.)+sun*beamSun+power*vec3(1.25,.55,.115);
   if(id==7.){
     vec3 v=vpos;
     rgb=albedo*.00434*(env+sun*beamSun)*(.964+.155*(stone-.78));
     float a=cos(2.2*world.x+1.3*world.z-2.84*tm),b=cos(3.7*world.z-1.37*world.x-3.71*tm);
     vec3 N=normalize(vec3(-.046*a+.016*b,1.,-.027*a-.044*b)+vec3(.12,0.,.086)*(stone-.69));
     float chop=sin(8.6*world.z-5.7*world.x+tm*2.23+.53*a);
     N=normalize(N+vec3(.029*chop,0.,.042*chop));
     vec3 skyRay=reflect(-v,N);
     float glint=pow(max(dot(skyRay,solar),0.),156.);
     float fr=.18+.72*pow(1.-max(0.,dot(v,N)),3.);
     vec3 refl=texture(sk,vec2(.5+atan(skyRay.x,skyRay.z)/6.2831853,clamp(skyRay.y,.004,.998))).rgb;
     float bands=.5+.5*cos(4.2*world.z+1.1*world.x+a+b+tm*1.59);
     rgb+=vec3(.068,.092,.073)*pow(bands,9.)*max(dot(v,N),0.)*beamSun;
     rgb=mix(rgb,refl,fr)+glint*beamSun*visibility;
   }
   if(id==16.)rgb+=fire*vec3(.8,.46,.133);
   if(id==9.){
     vec3 toEye=normalize(eye-world);
     vec3 halfDir=normalize(toEye+solar);
     float glint=pow(max(0.,dot(normal,halfDir)),18.);
     float rim=pow(1.-clamp(abs(dot(normal,toEye)),0.,1.),3.);
     vec3 ray=reflect(-toEye,normal);
     vec3 lightSky=textureLod(sk,vec2(.5+atan(ray.x,ray.z)/6.2831853,max(.003,ray.y)),0.).rgb;
     float facing=smoothstep(-.145,.115,ray.y+(stone-.79)*.26);
     vec3 glimmer=mix(vec3(.37,.27,.18)*env,lightSky,facing);
     rgb=rgb*.88+.31*glimmer*vec3(1.,.76,.34)+env*vec3(.136,.089,.02);
     rgb.r*=1.075;
     rgb+=vec3(1.,.86,.54)*(sun*glint*.83+rim*.19)*beamSun;
   }
   float fog=clamp((1.-12.*gl_FragCoord.w)*.00112/(gl_FragCoord.w+.00063),0.,.99);
   if(id==4.||id==1.)rgb+=pow(max(dot(reflect(-vpos,normal),solar),0.),26.)*.103*beamSun*visibility;
   if(id==22.||id==23.){
     float silk=pow(max(0.,dot(normal,normalize(vpos+solar))),id==22.?24.:17.);
     float fuzz=pow(1.-clamp(abs(dot(normal,vpos)),0.,1.),3.);
     rgb+=beamSun*visibility*silk*(id==22.?.22:.076)+env*fuzz*vec3(.13,.092,.064);
     rgb+=vec3(.045,.017,.011)*max(0.,.6-dot(normal,solar))*visibility;
   }
   if(crafted){
     float edge=pow(1.-clamp(abs(dot(vpos,normal)),0.,1.),3.);
     float shine=max(0.,dot(normal,normalize(vpos+solar)));
     float spec=(id==33.||id==34.)?.194:id==29.?.59:id==30.?.146:id==26.?.078:id==32.?.119:.019;
     vec3 hue=id==29.?vec3(1.,.79,.49):vec3(1.,.963,.88);
     rgb+=hue*(beamSun*visibility*pow(shine,id==29.?39.:19.)*spec+env*edge*((id==21.||id==31.)?.116:.049));
   }
   if(id==25.||id==24.||id==18.)rgb+=albedo/255.*vec3(.99,.89,.54)*beamSun*.31*max(0.,-dot(solar,normal))*visibility;
   fog=clamp(fog*1.14+.042*smoothstep(18.,107.,radius)*(1.-smoothstep(-9.,44.,world.y-eye.y)),0.,.987);
   float air=pow(max(0.,dot(-vpos,solar)),7.);
   rgb+=beamSun*.076*air*(.42+fog);
   rgb=rgb/(1.+max(rgb-.84,vec3(0.))*.69);
   pixel=vec4(mix(rgb,haze/255.,fog),1.);
 }`);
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
 void main(){a=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(a,.999999,1.);}`,`
 in vec2 a;
 uniform vec4 ang;
 uniform vec2 fov;
 uniform sampler2D sk;
 uniform float tm;
 out vec4 pixel;
 void main(){
 vec2 v=a*fov;float f=ang.w-ang.z*v.y;
 vec3 ray=normalize(vec3(v.x*ang.y+f*ang.x,v.y*ang.w+ang.z,v.x*ang.x-f*ang.y));
 pixel=texture(sk,vec2(.5+atan(ray.x,ray.z)/6.2831853,max(.002,ray.y)));
 }`);
 function tex(unit,target,filter){
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,gl.createTexture());
  gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,filter);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,filter)
 }
 const tt=gl.TEXTURE_2D,ta=gl.TEXTURE_2D_ARRAY;
 tex(0,ta,gl.LINEAR);
 gl.texStorage3D(ta,9,gl.RGBA8,256,256,textures.length);
 const rgba=new Uint8Array(256*256*4);
 function putLayer([layer],i){
   for(let j=0;j<65536;j++){
     let x=j&255,y=j&65280;
     rgba[4*j]=layer[j];
     rgba[4*j+1]=clamp(128+2*(layer[y|((x+1)&255)]-layer[y|((x-1)&255)]),0,255);
     rgba[4*j+2]=clamp(128+2*(layer[(j+256)&65535]-layer[(j-256)&65535]),0,255);
     rgba[4*j+3]=255
   }
   const rgb=typeof waresRGB==='undefined'?null:waresRGB[i]?.[0];
   const bump=typeof studyNormals==='undefined'?null:studyNormals[i];
   if(rgb)for(let j=0;j<65536;j++){
     rgba[4*j]=rgb[3*j];rgba[4*j+1]=rgb[3*j+1];rgba[4*j+2]=rgb[3*j+2]
   }
   if(bump)for(let j=0;j<65536;j++){
     rgba[4*j+1]=bump[3*j+1];rgba[4*j+2]=bump[3*j+2]
   }
   gl.texSubImage3D(ta,0,0,0,i,256,256,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
 }
 textures.forEach(putLayer);
 uploadMaterials=ids=>{
   gl.activeTexture(gl.TEXTURE0);
   for(const i of ids)putLayer(textures[i],i);
   gl.generateMipmap(ta);
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Material upload failed')
 };
 const af=gl.getExtension('EXT_texture_filter_anisotropic');
 if(af)gl.texParameterf(ta,af.TEXTURE_MAX_ANISOTROPY_EXT,min(4,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 gl.generateMipmap(ta);gl.texParameteri(ta,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 tex(1,tt,gl.NEAREST);
 gl.texImage2D(tt,0,gl.R16UI,SM,SM,0,gl.RED_INTEGER,gl.UNSIGNED_SHORT,field);
 tex(2,tt,gl.LINEAR);gl.texImage2D(tt,0,gl.RGBA,1024,256,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(sky.buffer));gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 tex(3,tt,gl.LINEAR);gl.texImage2D(tt,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,lampMap);
 gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(tt,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 let oldSky=skyVersion,oldField=fieldVersion;
 const depthSize=portable?768:gl.drawingBufferWidth>900?2048:1536;
 function depthLayer(unit,depthSize){
 const closeBuffer=gl.createFramebuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,closeBuffer);
 tex(unit,tt,gl.LINEAR);
 gl.texImage2D(tt,0,gl.DEPTH_COMPONENT24,depthSize,depthSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 gl.texParameteri(tt,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(tt,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.texParameteri(tt,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tt,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 const shadows=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {frame:closeBuffer,ok:shadows}
 }
 const closeLayer=depthLayer(4,depthSize),closeBuffer=closeLayer.frame,shadows=closeLayer.ok;
 const actorSize=portable?512:1024,actorLayer=depthLayer(5,actorSize);
 const centerLoc=gl.getUniformLocation(depthProg,'center'),tiltLoc=gl.getUniformLocation(depthProg,'tilt'),spanLoc=gl.getUniformLocation(depthProg,'span');
 let centerX=Infinity,centerZ=Infinity,lastTilt=-1,lastStyle=0,enabled=false;
 function uniforms(p){
  gl.useProgram(p);
  let u=name=>gl.getUniformLocation(p,name);
  for(let [k,n] of [['tex',0],['lightMap',1],['sk',2],['lamps',3],['closeDepth',4],['actorDepth',5]]){let loc=u(k);if(loc!==null)gl.uniform1i(loc,n)}
  return {p,eye:u('eye'),ang:u('ang'),fov:u('fov'),tm:u('tm'),env:u('env'),sun:u('beamSun'),haze:u('haze'),solar:u('solar'),tilt:u('tilt'),fire:u('fire'),nearField:u('nearField'),focusPoint:u('focusPoint')}
 }
 const mu=uniforms(main),su=uniforms(heavens);
 function set(u,c,t){gl.useProgram(u.p);gl.uniform4f(u.ang,c.si,c.co,c.sp,c.cp);gl.uniform2f(u.fov,c.fw,c.fh);gl.uniform1f(u.tm,t)}
 const buf=gl.ARRAY_BUFFER,stream=gl.createBuffer();
 const multi=!packedWorld&&gl.getExtension('WEBGL_multi_draw');
 let capacity=0;
 for(let c of cells.values())capacity+=c.parts?.length||1;
 const starts=new Int32Array(capacity),counts=new Int32Array(capacity);
 // Mobile: one 28 MiB vertex arena, populated on demand. Rewinding
 // invalidates addresses, never the CPU world or the current game state.
 const arenaVertices=portable?1048575:2796201;
 let epoch=1,write=0,staging;
 function drawNearby(objects){
   let at=write,used=0;
   function submit(){
     if(!used)return;
     gl.bufferSubData(buf,at*siteStride,staging.subarray(0,used));used=0;at=write
   }
   for(const o of objects){
     if(o.resident===epoch)continue;
     if(write+o.count>arenaVertices){submit();break}
     if(used+o.bytes.length>staging.length)submit();
     if(o.bytes.length>staging.length){
       gl.bufferSubData(buf,write*siteStride,o.bytes);at=write+o.count
     }else{staging.set(o.bytes,used);used+=o.bytes.length}
     o.resident=epoch;o.start=write;write+=o.count
   }
   submit();
   let first=0,n=0;
   function draw(){if(n)gl.drawArrays(gl.TRIANGLES,first,n);n=0}
   for(const o of objects){
     if(o.resident!==epoch){
       draw();
       if(o.count>arenaVertices)throw Error('Oversized city cell');
       if(write+o.count>arenaVertices){epoch++;write=0}
       gl.bufferSubData(buf,write*siteStride,o.bytes);
       o.resident=epoch;o.start=write;write+=o.count
     }
     if(first+n!==o.start){draw();first=o.start}
     n+=o.count
   }
   draw()
 }
 function drawBatches(objects){
   if(packedWorld){drawNearby(objects);return}
   if(!multi){for(let o of objects)gl.drawElements(gl.TRIANGLES,o.count,gl.UNSIGNED_INT,4*o.start);return}
   let j=0;
   for(let o of objects){
     if(j&&starts[j-1]+4*counts[j-1]===4*o.start)counts[j-1]+=o.count;
     else{starts[j]=4*o.start;counts[j]=o.count;j++}
   }
   if(j)multi.multiDrawElementsWEBGL(gl.TRIANGLES,counts,0,gl.UNSIGNED_INT,starts,0,j)
 }

 const base=gl.createBuffer(),element=gl.ELEMENT_ARRAY_BUFFER;
 if(packedWorld){
   staging=new Uint8Array(1024*1024);
   splitBatches=true;
   staticMeshBytes=arenaVertices*siteStride;
   gl.bindBuffer(buf,base);gl.bufferData(buf,staticMeshBytes,gl.STATIC_DRAW);
   if(gl.getBufferParameter(buf,gl.BUFFER_SIZE)!==staticMeshBytes||gl.getError()!==gl.NO_ERROR)throw Error('City buffer unavailable')
 }else{
 let {indices,unique}=indexSite(cells);
 gl.bindBuffer(element,gl.createBuffer());gl.bufferData(element,indices,gl.STATIC_DRAW);
 if(gl.getBufferParameter(element,gl.BUFFER_SIZE)!==indices.byteLength)throw Error('Insufficient index memory');
 gl.bindBuffer(buf,base);gl.bufferData(buf,unique*siteStride,gl.STATIC_DRAW);
 if(gl.getBufferParameter(buf,gl.BUFFER_SIZE)!==unique*siteStride)throw Error('Insufficient GPU memory');
 let stage;
 for(let c of cells.values()){
   stage=packSite(c,stage,indices);
   gl.bufferSubData(buf,c.vertexStart*siteStride,stage,0,c.vertexCount*siteStride)
 }
 staticMeshBytes=indices.byteLength+unique*siteStride;
 stage=indices=null;
 if(gl.getError()!==gl.NO_ERROR)throw Error('Invalid GPU upload');
 // Keep broad batches on GPUs lacking low-overhead multi-draw.
 splitBatches=!!multi;
 for(let c of cells.values()){
   c.casters=shadowPositions(c.v);c.v=null;
   if(c.parts)for(let run of c.parts){run.start=c.start+run.offset;run.v=null}
 }
 }
 function bind(b){
   gl.bindBuffer(buf,b);
   const fixed=b===base;
   for(let i=0;i<4;i++){
     gl.enableVertexAttribArray(i);
     if(fixed)gl.vertexAttribPointer(i,[3,2,4,4][i],i<2?gl.FLOAT:gl.UNSIGNED_BYTE,false,siteStride,[0,12,20,24][i]);
     else gl.vertexAttribPointer(i,[3,2,3,2][i],gl.FLOAT,false,40,[0,12,20,32][i])
   }
 }
 liveShadows=actorLayer.ok;
 return function(c,objects,actors,t){
   if(oldSky!==skyVersion){
    gl.activeTexture(gl.TEXTURE2);gl.texSubImage2D(tt,0,0,0,1024,256,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(sky.buffer));oldSky=skyVersion
   }
   if(oldField!==fieldVersion){
    gl.activeTexture(gl.TEXTURE1);gl.texSubImage2D(tt,0,0,0,SM,SM,gl.RED_INTEGER,gl.UNSIGNED_SHORT,field);oldField=fieldVersion
   }
   // Camera-centred orthographic shadow pass, refreshed on tile changes.
   // Keep a separate small depth layer for moving actors.
   enabled=shadows&&quality!=='low'&&level>.5;
   let cx=c.x-c.y*SX,cz=c.z-c.y*SZ;
   if(enabled&&(abs(cx-centerX)>6||abs(cz-centerZ)>6||lastTilt!==fieldVersion||lastStyle!==variant)){
     centerX=cx;centerZ=cz;lastTilt=fieldVersion;lastStyle=variant;
     gl.bindFramebuffer(gl.FRAMEBUFFER,closeBuffer);gl.viewport(0,0,depthSize,depthSize);
     gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
     gl.useProgram(depthProg);gl.uniform1f(spanLoc,38);gl.uniform2f(centerLoc,cx,cz);gl.uniform2f(tiltLoc,SX,SZ);
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.54,2.);
     bind(base);let casters=[];
     for(let o of cells.values()){
       if(!layerActive(o.style))continue;
       if(abs(o.cx-o.cy*SX-cx)>39+o.rad*(1+abs(SX))||abs(o.cz-o.cy*SZ-cz)>39+o.rad*(1+abs(SZ)))continue;
       if(packedWorld&&o.parts)casters.push(...o.parts);else casters.push(o)
     }
     drawBatches(casters);
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   bind(stream);gl.bufferData(buf,actors,gl.DYNAMIC_DRAW);
   // Stabilise the actor shadow grid in sun space during camera turns.
   const ax=round(cx*32)/32,az=round(cz*32)/32;
   if(liveShadows){
     gl.bindFramebuffer(gl.FRAMEBUFFER,actorLayer.frame);
     gl.viewport(0,0,actorSize,actorSize);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
     gl.useProgram(depthProg);gl.uniform1f(spanLoc,16);gl.uniform2f(centerLoc,ax,az);gl.uniform2f(tiltLoc,SX,SZ);
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.22,2.);
     gl.drawArrays(gl.TRIANGLES,0,actors.opaque/10);
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.disable(gl.DEPTH_TEST);set(su,c,t);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.enable(gl.DEPTH_TEST);set(mu,c,t);gl.uniform3f(mu.eye,c.x,c.y,c.z);
   gl.uniform3f(mu.focusPoint,ax,az,liveShadows?1:0);
   gl.uniform3f(mu.nearField,enabled?centerX:0,enabled?centerZ:0,enabled?1:0);
   gl.uniform3fv(mu.env,light.ambient);gl.uniform3fv(mu.sun,light.direct);gl.uniform3fv(mu.solar,light.sun);
   gl.uniform3fv(mu.haze,light.haze);gl.uniform2f(mu.tilt,SX,SZ);gl.uniform1f(mu.fire,light.flame);
   bind(stream);gl.drawArrays(gl.TRIANGLES,0,actors.opaque/10);
   bind(base);drawBatches(objects);
   bind(stream);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,actors.opaque/10,(actors.length-actors.opaque)/10);gl.depthMask(true);gl.disable(gl.BLEND)
 }
}
