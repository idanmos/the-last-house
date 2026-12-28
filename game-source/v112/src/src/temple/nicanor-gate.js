// nicanor.js
'use strict';
// Nicanor. Middot 2:3, 2:5-6, Shekalim 6:3 and Middot 1:4.
// The recesses, metalwork and joinery are artistic. Placement of the two lower
// entries follows the Temple Institute's reconstruction of the western wall.
// No new passage or collider. The original door leaves stay folded back.
function nicanorCraft(){
 const old=detail,cu=0xb46a39,worn=0xd99955,shadow=0x47281b,edge=0xf2b675;
 function loop(x,y,z,r,side,axis=0){
   const P=(a,t)=>axis?[x+side*t,y+r*sin(a),z+r*cos(a)]:[x+r*cos(a),y+r*sin(a),z+side*t];
   beam(P(PI/2,0),P(PI/2,r*.64),.52*r,cu,9,8,.28*r);
   const n=axis?18:12;
   function point(i,j){
     let a=i*TAU/n,b=j*TAU/5*side*(axis?-1:1),u=r*(1+.136*cos(b)),v=r*(.46+.136*sin(b));
     return axis?[x+side*v,y+u*sin(a),z+u*cos(a)]:[x+u*cos(a),y+u*sin(a),z+side*v]
   }
   for(let i=0;i<n;i++)for(let j=0;j<5;j++)
     face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),worn,9)
 }
 // Multiplank doors. Frame posts stand proud of their shadowed reveal.
 function door(x,y,z,s,w,h,wicket=false){
   const mat=wicket?9:5,leaves=wicket?1:2;
   function plate(a,b,k,width,ht,d,c,m){
     box(x+a,y+b,z+s*(k+d*.5),width,ht,d,c,m)
   }
   detail=3;
   plate(0,0,-.013,w+.09,h+.045,.03,0x2b1b16,0);
   plate(0,-.011,-.12,w+.43,.067,.31,ivory,4);
   for(let side of [-1,1]){
     plate(side*(w/2+.116),.023,-.162,.222,h,.282,stone,4);
     plate(side*(w/2+.131),.074,.118,.144,h-.118,.05,white,4);
     plate(side*(w/2+.19),.074,.165,.027,h-.118,.022,ivory,4)
   }
   plate(0,h,-.17,w+.544,.22,.342,ivory,4);
   plate(0,h+.219,-.181,w+.692,.066,.394,white,4);
   plate(0,h+.282,-.117,w+.526,.093,.235,stone,4);
   for(let i=0;i<leaves;i++){
     let span=w/leaves,a=(i-(leaves-1)*.5)*span;
     for(let j=-2;j<=2;j++)plate(a+j*span*.196,.061,.014,span*.19,h-.087,.033,
        tone(wicket?cu:0x885532,1+.083*sin(j*4.2+i+x)),mat);
     detail=2;
     for(let side of [-1,1])plate(a+side*(span*.5-.058),.064,.043,.083,h-.089,.037,wicket?worn:wood,mat);
     for(let b of [.14,h*.51,h-.206]){
       plate(a,b,.076,span-.022,.102,.032,wicket?worn:0x623922,mat);
       detail=1;
       for(let side of [-1,1]){
         let u=x+a+side*(span/2-.059);
         beam([u,y+b+.052,z+s*.107],[u,y+b+.052,z+s*.132],.024,edge,9,6,.011)
       }
     }
     let knob=a+(leaves===1?(x>0?.19:-.19):(i?-.19:.19))*span;
     plate(knob,.934,.044,.13,.218,.04,shadow,9);
     loop(x+knob,y+1.007,z+s*.083,.083,s);
     detail=3
   }
 }
 try{
   for(let s of [-1,1]){
     // A wicket on each side. Their feet meet the edge of the upper landing.
     detail=3;
     box(s*5.345,court-.89,35.424,1.602,.88,.373,ivory,4);
     door(s*5.345,court,35.493,1,1.214,2.218,true);
     door(s*5.345,court,31.591,-1,1.214,2.218,true);
     // Closed entries to the space below the upper court, then the rooms
     // for the attendants facing into the Court of Israel.
     door(s*12.528,women,34.652,1,1.928,2.281);
     door(s*12.528,court,32.33,-1,1.694,2.36);
     detail=2;
     // Deep reveals above the little gates, with pierced, diagonal grilles.
     const X=s*5.49;
     for(let h of [court+4.22,court+7.12]){
       relief(X,h,35.39,1.596,1.968,.079,ivory,4);
       relief(X,h+.137,35.47,1.346,1.661,.028,0x36241a,5);
       relief(X,h+.029,35.41,1.738,.129,.221,white,4);
       for(let q of [-1,1]){
         box(X+q*.677,h+.155,35.533,.061,1.631,.085,worn,9);
         for(let i=-4;i<=4;i++){
           let k=.294*i,l=max(-.647,-.8-k),r=min(.647,.8-k),z=35.531+.018*q;
           beam([X+l,h+.961+q*(l+k),z],[X+r,h+.961+q*(r+k),z],.021,cu,9,4)
         }
       }
     }
     // Open inner faces. Each bronze coffer has its own raised field and rim.
     for(let k=0;k<4;k++){
       let b=court+.61+2.06*k,z=34.05;
       detail=2;
       box(s*2.017,b+.078,z,.027,1.457,1.696,cu,9);
       for(let q of [-1,1]){
         box(s*1.998,b+.094,z+q*.778,.027,1.423,.072,worn,9);
         box(s*1.997,b+.772+q*.611,z,.032,.074,1.493,worn,9)
       }
       detail=1;
       for(let q of [-1,1])for(let p of [-1,1]){
         let y=b+.773+q*.609,v=z+p*.777;
         beam([s*1.989,y,v],[s*1.949,y,v],.054,edge,9,7,.031)
       }
     }
     loop(s*1.996,court+1.379,33.528,.173,-s,1)
   }
 }finally{detail=old}
}

;
