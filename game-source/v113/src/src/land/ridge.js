// ridge.js
'use strict';
// Runtime interpolation in the same metre frame used by hoof contacts.
// The offline pass already aligned the trough to the ford.
function reliefY(x,z){
 let a=clamp((x+1600)/20,0,139.9999),b=clamp((z+40)/20,0,101.9999);
 let i=floor(a),j=floor(b),A=eastRelief[i],B=eastRelief[i+1];
 return .1*mix(mix(A[j],A[j+1],b-j),mix(B[j],B[j+1],b-j),a-i)
}
function streamBed(x){
 let a=clamp((x+1600)/20,0,139.9999),i=floor(a);
 return .1*mix(kidronBed[i],kidronBed[i+1],a-i)
}
function hillFormula(x,z){
 let north=clamp((x+310)/100,0,1),edge=125+35*north;
 let base=mix(cityHeight(x,125),clamp((x-214)*.25,0,17)-16.6*(1-smooth(200,226,x)),north); // the ground lies at the foot of the Temple Mount's eastern wall, not at its top
 let floorY=streamBed(x),r=smooth(edge,edge+128,z);
 let approach=mix(base,floorY,clamp((z-edge)/(333-edge),0,1));
 let mapped=reliefY(x,z),far=smooth(12,57,abs(z-333));
 // Retain the excavated western approach, the reconstructed wall and a
 // continuous seasonal drainage bed. Weathered microrelief is illustrative.
 let irregular=.41*sin(x*.045+z*.063)+.24*cos(x*.106-z*.092)+.15*sin(x*.018+z*.165);
 let banks=floorY+.242*abs(z-333);
 let y=mix(approach,mix(banks,mapped+irregular,far),r);
 // The satellite shows the terrace of debris and later graves that has piled up under the Temple Mount since 70 CE.
 // In 66 the slope fell almost straight from the foot of the wall to the stream, so the wall towered over the valley.
 let k=smooth(-400,-310,x)*(1-smooth(214,330,x)),t=(z-edge)/(333-edge);
 if(k>0&&t>0&&t<1)y=mix(y,min(y,mix(base,floorY,t)+1.8*sin(PI*t)+.5*irregular*sin(PI*t)),k);
 return y
}
// Compute the 10 m contour intervals from the playable surface. Crossing
// each triangle individually keeps the diagonals identical to the terrain.
function drawElevations(ctx){
 const strokes=[[],[]];
 function segment(a,b,c){
   if(a[1]>b[1])[a,b]=[b,a];
   if(b[1]>c[1])[b,c]=[c,b];
   if(a[1]>b[1])[a,b]=[b,a];
   for(let k=(floor(a[1]/10)+1)*10;k<=c[1];k+=10){
    const point=(p,q)=>{let t=(k-p[1])/(q[1]-p[1]);return [mix(p[2],q[2],t),-mix(p[0],q[0],t)]};
    strokes[k%50?0:1].push([point(a,c),k<=b[1]?point(a,b):point(b,c)])
   }
 }
 for(let i=-95;i<34;i++)for(let j=0;j<valleyRows.length-1;j++){
   if(i>=-27&&valleyRows[j]<160)continue;
   let p=(a,b)=>[a*10,hillPoint(a,b),valleyRows[b]];
   let A=p(i,j),B=p(i,j+1),C=p(i+1,j+1),D=p(i+1,j);
   segment(A,B,C);segment(A,C,D);
   let slope=(B[1]+C[1]-A[1]-D[1])/(2*(B[2]-A[2]));
   ctx.fillStyle=slope>0?'rgba(94,117,61,'+min(.35,slope*.76)+')':'rgba(255,238,180,'+min(.55,-slope)+')';
   ctx.fillRect(A[2],-D[0],B[2]-A[2]+.2,10.2)
 }
 strokes.forEach((paths,i)=>{
   ctx.strokeStyle=i?'#73502f97':'#80532559';ctx.lineWidth=i?2.6:1.44;
   ctx.beginPath();for(let [a,b] of paths){ctx.moveTo(...a);ctx.lineTo(...b)}ctx.stroke()
 })
}
// Sparse baked ring beyond the rideable terrain. Reuse every boundary vertex.
function ridgeHorizon(){
 if(window.createRegions)return; // real terrain replaces the painted ring
 const keep=detail;detail=9;
 const colour=0xb79e70;
 function point(x,z){return [x,hillFormula(x,z),z]}
 for(let i=-95;i<34;i++){
   let x=i*10,A=point(x,1572),D=point(x+10,1572);
   for(let z=1597;z<=1898;z+=25){
     let B=point(x,z),C=point(x+10,z);
     face(A,B,C,D,colour,8);A=B;D=C
   }
 }
 let rows=valleyRows.concat(Array.from({length:13},(_,i)=>1597+25*i));
 for(let side of [-1,1])for(let i=0;i<18;i++){
   let edge=side===1?340:-950,x=edge+side*i*30;
   for(let j=0;j<rows.length-1;j++){
     let z=rows[j],Z=rows[j+1];if(side===1&&z<160)continue;
     let a=point(x,z),b=point(x,Z),c=point(x+30*side,Z),d=point(x+30*side,z);
     if(side===1)face(a,b,c,d,colour,8);else face(d,c,b,a,colour,8)
   }
 }
 detail=keep
}
// Arc length in the model, including each turn and the elevation change.
// Interactive labels sample the same route as the horse steering assist.
let eastSection;
function pathSection(){
 const pts=[];let distance=0,a;
 for(let z=96;z<=744;z++){
   let x=roadEast(z),y=height(x,z);
   if(a)distance+=hypot(x-a.x,y-a.y,1);
   pts.push(a={x,y,z,distance})
 }
 const low=min(...pts.map(p=>p.y)),high=max(...pts.map(p=>p.y));
 return {pts,distance,low,high}
}
function paintSection(){
 let {pts,distance,low,high}=eastSection??=pathSection();
 let g=$('sectionLine').getContext('2d'),X=n=>28+824*n.distance/distance,Y=n=>158-122*(n.y-low)/(high-low);
 let nearest=pts[0],closest=Infinity;
 g.clearRect(0,0,880,190);g.lineWidth=1.5;g.strokeStyle='#efd09942';
 for(let j=0;j<=3;j++){g.beginPath();g.moveTo(28,36+j*41);g.lineTo(852,36+j*41);g.stroke()}
 g.beginPath();
 for(let t of pts){
   g.lineTo(X(t),Y(t));
   let d=hypot(t.x-p.x,t.z-p.z);
   if(d<closest){closest=d;nearest=t}
 }
 g.lineWidth=4;g.strokeStyle='#e9c988';g.stroke();g.lineTo(852,186);g.lineTo(28,186);g.closePath();
 let ink=g.createLinearGradient(0,30,0,190);ink.addColorStop(0,'#d7ac5f89');ink.addColorStop(1,'#98743d15');g.fillStyle=ink;g.fill();
 function dot(t,s,c){
   g.beginPath();g.arc(X(t),Y(t),s,0,TAU);g.fillStyle=c;g.fill();g.lineWidth=2;g.strokeStyle='#251e16';g.stroke()
 }
 for(let z of [96,333,526,744])dot(pts[z-96],8,'#ffdfa5');
 if(closest<18){dot(nearest,15,'#f8efce');dot(nearest,10,'#1e817c')}
 $('rideInfo').textContent='אורך הדרך בדגם כ־'+(distance/1000).toFixed(2)+' ק״מ. מהמעבר בקדרון לתצפית מטפסים כ־'+round(pts.at(-1).y-pts[237].y)+' מ׳.'
}
function ridgeView(){
 visit(14);changeView(true);yaw=p.heading=0;pitch=-.078
}

;
