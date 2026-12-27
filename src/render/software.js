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
