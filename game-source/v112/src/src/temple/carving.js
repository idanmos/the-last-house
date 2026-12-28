// carving.js
'use strict';
// Relief is actual geometry. The bands, mouldings and non-figurative ornament
// are an interpretation, independent of the two possible portal dimensions.
function relief(x,y,z,w,h,d,c,mat=4,bevel=.07){
 const b=min(w*.22,h*.22,bevel);
 function rect(t,u){return [[x-w/2+t,y+t,z+u,.79],[x+w/2-t,y+t,z+u,.79],[x+w/2-t,y+h-t,z+u],[x-w/2+t,y+h-t,z+u]]}
 const a=rect(0,0),k=rect(.2*b,d*.52),r=rect(b,d);
 for(let i=0;i<4;i++){
  let j=(i+1)%4;
  face(a[i],a[j],k[j],k[i],tone(c,.83),mat);
  face(k[i],k[j],r[j],r[i],tone(c,1.035),mat)
 }
 face(...r,c,mat)
}
function rosette(x,y,z,R,c=glint,petals=8){
 function pt(i,r,h){let a=TAU*i/petals;return [x+R*r*cos(a),y+R*r*sin(a),z+R*h]}
 for(let i=0;i<petals;i++){
   let a=pt(i,.12,.1),b=pt(i-.38,.57,.06),d=pt(i+.38,.57,.06),e=pt(i,.96,.06),m=pt(i,.6,.275);
   for(let [u,v] of [[a,b],[b,e],[e,d],[d,a]])face(u,v,m,null,c,9);
   face(pt(i-.5,1,.026),pt(i+.5,1,.026),pt(i,1,.13),null,bronze,9)
 }
 beam(pt(0,0,0),pt(0,0,.26),R*.24,gold,9,8,R*.11)
}
function carving(y,gate,high,josephus){
 const marble=0xfff4dc;
 detail=4;
 for(let s of [-1,1]){
   // Coursed limestone with a recessed margin and an individually dressed centre.
   if(!josephus){
    let l=10.3,r=18.61;
    for(let j=0;j<20;j++){
     let x=l,k=0;
     while(x<r-.001){
      let w=(k===0&&j%2?1.51:2.87)+.39*cos(j*5+k*2);
      if(x+w>r-1.22)w=r-x;
      relief(s*(x+w*.5),y+1.39+1.44*j,.146,w-.019,1.419,.078+.016*sin(j+k),tone(marble,.966+.026*cos(17*j-5*k)),4,.064);
      x+=w;k++
     }
    }
   }
   for(let x of [s*8.92,s*20.02]){
    for(let k=0;k<5;k++){
     let ht=[0,.17,.24,.72,.88][k];
     relief(x,y+ht,.85,[3.38,3.31,3.1,3.18,3.22][k],[.17,.07,.48,.16,.10][k],.235,k===1?gold:marble,k===1?9:4,.043)
    }
    for(let k=-4;k<=4;k++){
     let u=x+k*.263;
     relief(u,y+1.29,.704,.159,28.77,.122,marble,4,.064)
    }
    // Layered leaves, curled tips and abacus.
    for(let j=0;j<2;j++)for(let i=0;i<7-j;i++){
      let u=x+(i-3+j*.5)*.369,v=y+28.36+j*.65;
      for(let a of [-1,1]){
       let A=[u,v,.831],B=[u+a*.19,v+.66,1.025],C=[u+a*.085,v+1.13,1.22],D=[u,v+.75,1.28];
       face(A,B,D,null,j?marble:ivory,4,1,[a*.57,.25,.77]);face(B,C,D,null,marble,4,1,[a*.51,.49,.7])
      }
      beam([u,v+.25,.968],[u,v+1.02,1.266],.039,gold,9,5,.021)
    }
    for(let a of [-1,1]){
      let v=i=>[x+a*(1.18+(.44-.015*i)*cos(i*.48)),y+30.34+(.44-.015*i)*sin(i*.48),1.202+.006*i];
      for(let j=0;j<21;j++)beam(v(j),v(j+1),.104,ivory,4,7,.096)
    }
    rosette(x,y+30.57,1.28,.41)
   }
   let x=s*(gate/2+1.52);
   for(let k=0;k<2;k++)relief(s*(gate/2+.875+1.29*k),y,.204,.12,high,.172,glint,9,.03);
   let n=floor(high/1.73);
   for(let i=0;i<n;i++){
     let h=high/n,b=y+i*h;
     relief(x,b+.025,.176,1.14,h-.05,.121,0xbc7424,9);
     relief(x,b+.108,.298,.976,h-.216,.085,gold,9);
     rosette(x,b+h*.5,.386,.434,i%2?glint:0xffe38f)
   }
   for(let i=0;i<10;i++)relief(s*(i+1)*2.12,y+35.86,.04,1.99,2.43,.18,marble,4,.09);
   if(!josephus){
     for(let i=0;i<5;i++)for(let j=-2;j<3;j++)rosette(s*(2.23+.33*i)+j*.896,y+17.935+i*1.14,.765,.112,glint,6)
   }
 }
 // Undercut frieze and cornice.
 relief(0,y+32.5,.536,43.89,1.86,.12,0xc8882f,9);
 for(let i=-16;i<=16;i++){
  let x=i*1.31;
  rosette(x,y+33.43,.671,.55);
  for(let s of [-1,1])beam([x-.654,y+33.43,.699],[x,y+33.43+s*.781,.699],.048,glint,9,5)
  for(let s of [-1,1])beam([x+.654,y+33.43,.699],[x,y+33.43+s*.781,.699],.048,glint,9,5)
 }
 for(let i=-21;i<=21;i++)relief(i*1.02,y+38.09,.12,.39,.38,.6,marble,4,.03);
 for(let s of [-1,1]){
  let x=s*3.31;
  for(let i=0;i<6;i++){
   let v=y+.79+i*1.265;
   for(let j=0;j<3;j++)rosette(x+(j-1)*.45,v+.146*sin(j*PI*.5),-6.325,.144,glint,6)
  }
 }
 detail=0
}
function gateDetail(z,y,d,metal){
 detail=3;
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   relief(s*2.58,y+i*1.437,z+d*.5+.342,.59,1.38,.091,metal,9);
   rosette(s*2.58,y+i*1.437+.69,z+d*.5+.437,.223)
  }
  for(let j=0;j<11;j++)relief(s*4.9,y+.074+j*.81,z+d*.5+.014,2.12,.768,.1,ivory,4,.055)
 }
 for(let i=-5;i<=5;i++)rosette(i*.512,y+9.089,z+d*.5+.431,.204);
 detail=0
}

;
