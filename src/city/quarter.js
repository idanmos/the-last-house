// quarter.js
'use strict';
// A composite of features attested in the Upper City, not a surveyed floor plan.
const poolEdges=[0,.46,.9,1.34,1.78,2.3,2.76,4.26,4.72,5.18,5.64,6.10,6.56,7.02];
function poolFloor(x,z){
 if(abs(z-roadZ)>33.18||x< -927.55)return -96.2;
 const d=-878.5-x;
 return -96.2-.151*poolEdges.filter(a=>d>=a).length
}
function siloam(){
 const Z=roadZ;
 for(let i=0;i<poolEdges.length;i++){
  const a=poolEdges[i],b=poolEdges[i+1]??8.52,y=-96.2-.151*(i+1);
  for(let j=0;j<32;j++){
    let t=k=>Z-33.18+k*66.36/32+(k===0||k===32?0:.32*sin(1.881*i+k*3.115));
    box(-878.5-(a+b)/2,y-.24,(t(j)+t(j+1))/2,b-a,.24,t(j+1)-t(j)-.012,tone(ivory,.92+.065*sin(j*16+i*3)),4)
  }
 }
 for(let s of [-1,1]){
  box(-904,-101,Z+s*34.09,51,4.8,1.82,stone,3);
  box(-904,-101,Z+s*33.19,51,5.13,.35,0xe7d9bc,4,true);
  box(-904,-96.03,Z+s*33.19,51,.37,.49,ivory,4,true)
 }
 box(-928.52,-101,Z,1.98,4.8,66.4,ivory,3);
 box(-927.59,-100,Z,.35,4.2,66.4,0xdfd6bb,4,true);
 box(-886.91,-100,Z,.28,1.683,66.38,0xb3a183,4);
 water(-907.27,-98.98,Z,40.76,66.36);solid(-907.27,Z,40.76,66.36,-105,-95);
 mapped.push([-904,Z,51,70,'pool']);
 row(-904,-96.2,Z+37,48,true,4.65,5,.375);
 box(-904,-90.01,Z+37,50,.46,4.1,0xb87350,10)
}
function amphora(x,y,z,r,c){craftedAmphora(x,y,z,r,c)}
// The great house of the upper city. It is drawn by the town kit (part mt9_q0, placed by city/houses.js); here are only its walls and furniture as obstacles.
// Each row: from the street wall inwards x0, x1, along it s0, s1, height, and for ceilings the underside and the top. Written by game-source/town-kit/mon4.py.
const greatHouse=(()=>{
 const X=-45,Z=-472,H=20,rows=[[-0.3,0.4,-10.15,-1.3,5],[-0.3,0.4,1.3,10.15,5],[19.6,20.3,-10.15,10.15,5],[-0.3,20.3,-10.15,-9.5,5],[-0.3,20.3,9.5,10.15,5],[4.8,5.2,-9.5,-7.58,4.2],[4.8,5.2,-6.42,-1.2,4.2],[4.8,5.2,1.2,6.43,4.2],[4.8,5.2,7.57,9.5,4.2],[0.4,2.43,-2.6,-2.2,4.2],[3.58,4.8,-2.6,-2.2,4.2],[0.4,2.43,2.2,2.6,4.2],[3.58,4.8,2.2,2.6,4.2],[5.2,6.8,4.3,4.7,4.2],[13.2,19.6,4.3,4.7,4.2],[5.2,9.35,-4.7,-4.3,4.2],[10.85,19.6,-4.7,-4.3,4.2],[15.0,15.4,-9.5,-7.68,4.2],[15.0,15.4,-6.52,-4.7,4.2],[15.0,15.4,-4.3,-1.1,4.2],[15.0,15.4,1.1,4.3,4.2],[15.0,15.4,4.7,6.52,4.2],[15.0,15.4,7.68,9.5,4.2],[8.7,9.2,4.25,4.75,3],[10.8,11.3,4.25,4.75,3],[12.65,13.15,-3.55,-3.05,3],[12.65,13.15,-1.6,-1.1,3],[12.65,13.15,1.1,1.6,3],[12.65,13.15,3.05,3.55,3],[0.4,1.7,-1.35,-1.25,2.9],[0.4,1.7,1.25,1.35,2.9],[7.55,9.25,-3.35,-1.65,0.7],[5.4,7.0,3.6,4.3,0.7],[5.4,7.0,3.6,4.3,0.7],[5.4,7.0,3.6,4.3,0.7],[5.4,7.0,3.6,4.3,0.7],[5.4,7.0,3.6,4.3,0.7],[6.0,9.2,-4.3,-3.86,0.45],[11.75,12.45,-4.25,-3.55,0.6],[11.75,12.45,3.55,4.25,0.6],[5.45,6.75,8.5,9.1,0.78],[13.1,14.5,8.75,9.4,0.8],[5.6,6.6,-8.7,-5.5,0.6],[8.0,12.2,-9.48,-8.52,0.6],[13.7,14.7,-8.7,-5.5,0.6],[18.59,19.21,-1.95,-0.45,0.78],[18.59,19.21,0.45,1.95,0.78],[16.2,18.6,-4.17,-3.73,0.5],[16.2,18.6,3.73,4.17,0.5],[0.9,4.3,5.3,9.2,0.7],[0.4,1.75,-9.4,-6.8,0.8],[3.0,4.7,-9.45,-8.7,0.9],[18.55,19.5,-8.05,-6.15,0.6],[18.55,19.5,6.15,8.05,0.6],[-0.3,5.2,-10.15,10.15,4.2,4.6],[5.2,12.9,4.3,10.15,4.2,4.6],[5.2,12.9,-10.15,-4.3,4.2,4.6],[12.7,20.3,-10.15,10.15,4.2,4.6],[15,20.3,-10.15,10.15,4.6,7.9]];
 return {X,Z,H,
  holds:(x,z,y=25)=>x>X-.75&&x<X+20.75&&abs(z-Z)<10.6&&y>H-1&&y<H+9,
  // how much sky the eye sees in there, 0..1, or -1: the closed rooms, the halls open to the court, the court
  open:(x,z)=>{const a=x-X,s=Z-z;return a<0||a>20||abs(s)>9.9?-1:abs(s)<4.4&&a>5&&a<12.9?.5:abs(s)<4.4&&a<15.1?.24:s>4.4&&a>5&&a<15.1?.12:.03},
  solids(){for(const [a,b,s,t,h,top] of rows)solid(X+(a+b)/2,Z-(s+t)/2,b-a,t-s,top?H+h:H-3,H+(top||h))}}
})();
function mansion(){
 mapped.push([-35,-472,20,20,'court']);greatHouse.solids()
}
function trading(){
 const x=-859,z=-152.6,y=height(x,z),hemp=0xc9914e;
 for(let i=0;i<2;i++){
  let X=x+(i-.5)*1.01;
  box(X,y-.61,z,.32,1.39,.7,stone,4,true);
  // Stone table with two conical cavities, open right through the underside.
  for(let k=0;k<24;k++){
    function q(j,r,h,square=false){
     let a=j*TAU/24,f=square?.505/max(abs(cos(a)),abs(sin(a))):r;
     return [X+f*cos(a),y+h,z+f*sin(a),.65+.35*h]
    }
    let r=i?.227:.356;
    face(q(k,r,1),q(k+1,r,1),q(k+1,1,1,true),q(k,1,1,true),white,4,1,[0,1,0]);
    face(q(k+1,r,1),q(k,r,1),q(k,.028,.792),q(k+1,.028,.792),stone,4,.74,[0,1,0]);
    face(q(k+1,1,.77,true),q(k,1,.77,true),q(k,1,1,true),q(k+1,1,1,true),ivory,4)
  }
  pillar(X,y+.788,z,.029,.007,.029,umber,0,8)
 }
 solid(x,z,2.02,1.01);
 for(let s of [-1,1]){
  for(let t of [-1,1])pillar(x+s*3.16,y-1,z+t*1.91,.087,4.33,.072,wood,5,9);
  for(let i=0;i<3;i++)amphora(x+s*2.39,height(x+s*2.39,z),z-.77+i*.85,.33,i%2?0x974426:0xcc7442);
  solid(x+s*2.39,z,.74,2.49)
 }
 for(let i=0;i<24;i++){
  function pt(k,s){let t=k/24;return [x-3.47+t*6.94,y+3.45-.42*sin(PI*t)+.08*s,z+s*2.29]}
  face(pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1),i%4?0x994e33:hemp,6,1,[0,-1,0])
 }
 pouringJug(x+.811,y+1,z-.247,2.806,1.12);
 for(let i=0;i<6;i++)pillar(x-.76+.253*i,y+1.003,z+.4,.075,.095,.057,i%2?0x927254:0x765c44,4,7);
 for(let i=0;i<3;i++)stall(-865+i*8,-141,-1,[ochre,blue,wine][i])
}
function district(){
 let old=seed;seed=1931;mansion();trading();seed=old;
}

;
