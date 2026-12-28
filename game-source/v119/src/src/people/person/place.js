 const facing=(pose.look||0)+(hero?.062*sin(t*.85)+.095*transfer-.13*(pose.bank||0):0);
 let si=sin(ang),co=cos(ang),ar=dynamic.v,end=dynamic.used;
 const hcos=cos(facing),hsin=sin(facing),jointCos=cos(ang+facing),jointSin=sin(ang+facing);
 const originX=X*scale,originZ=Z*scale;
 for(let i=i0;i<end;i+=10){
   let l=ar[i]*scale,h=ar[i+1]*scale,f=ar[i+2]*scale;
   let rot=i>=headStart&&i<headEnd?facing:0;
   if(veil&&rot)rot*=smooth(1.402,1.582,ar[i+1]);
   let rc=co,rs=si;
   if(rot){
      let u=l-originX,w=f-originZ,a=hcos,b=hsin;
      rc=jointCos;rs=jointSin;
      if(veil&&rot!==facing){a=cos(rot);b=sin(rot);rc=co*a-si*b;rs=co*b+si*a}
      l=originX+u*a-w*b;f=originZ+w*a+u*b
   }
   let n=ar[i+9],nx=(n>>16)-127,nz=(n&255)-127;

   ar[i+9]=((round(rc*nx-rs*nz)+127)<<16)|(n&65280)|(round(rs*nx+rc*nz)+127);
   ar[i]=x+co*l-si*f;ar[i+1]=y+h;ar[i+2]=z+si*l+co*f;
   if(hero){ar[i+5]*=1.032;ar[i+6]*=1.019}
   if(ar[i+8]===0&&h<1.47&&h>.37&&((abs(l)<.226&&abs(f)<.29)||rider)){
     ar[i+8]=21;ar[i+3]=l*3.4+f*1.9;ar[i+4]=h*3.6+f*.45
   }
 }
 if(liveShadows||rider&&light.direct[0]<.01)return;
 // Cast the figure onto the local plane
 let footY=rider?height(x,z,y):y;
 let lit=!field||field[round((z-footY*SZ+SHZ)*SCALE)*SM+round((x-footY*SX+SHX)*SCALE)]<(footY+.38+128)*256;
 if(!lit&&!rider){
   for(let s of [-1,1]){
     let foot=feet[s>0?1:0],u=x+foot.side*co-foot.zf*si,v=z+foot.side*si+foot.zf*co;
     pillar(u,height(u,v,y)+.014,v,.091,.002,.096,0x8e7866,12,10,.81)
   }
 }
 if(lit){
  if(!hero&&!rider){
   const sy=footY+.015;
   face([x-.2,sy,z-.12],[x+.13,sy,z+.21],[x+.13-1.74*SX,sy,z+.21-1.74*SZ],[x-.2-1.74*SX,sy,z-.12-1.74*SZ],0x9b8575,12)
  }else{
   const baseY=footY+(rider?.043:.015),slopeDiv=z>125?clamp(1-(si*SX-co*SZ)*(pose.grade||0),.45,2.8):1;
   for(let i=i0;i<end;i+=10){
    const dh=(ar[i+1]-y+(rider?.684:0))/slopeDiv;
    streamVertex(ar[i]-dh*SX,baseY,ar[i+2]-dh*SZ,0,0,157,133,116,12,0)
   }
  }
 }
