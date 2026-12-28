 // A swept crown with asymmetric parting. Each narrow raised lock curves
 // down to the hairline, tapers against its neighbours and follows the nape.
 let curl=hero?guard?.56:.91:veil||priest?.15:.33+.3*(id%3),long=hero?guard?.026:.058:.023*(id%4);
 const part=hero?-.16:.32*sin(7*id),recede=!priest&&!veil&&id%4===1?.024:0;
 let locks=portrait?54:16;
 function cap(u,v){
   let a=u*TAU+(.19+part)*sin(v*PI)+.077*sin(3*v+id)*v;
   let front=max(0,-sin(a)),back=max(0,sin(a));
   let level=1.576+(.076+recede)*front**.52+.012*front*cos(id*1.87+a*4)-(.04+long)*back+.006*sin(a*7+id);
   let reach=.136+.012*curl,drop=1.61-level;
   let theta=v*(1.57+Math.asin(clamp(drop/reach,-.88,.86)));
   let wave=sin(28*u*PI+(3+6*part)*v+sin(7*v+3*u*PI)*curl)+.47*cos(52*PI*u-6*v);
   let dr=(.002+.0047*curl)*wave*sin(PI*v*.87);
   let w=sin(theta)*(1+.032*curl)+dr*8+.14*back*v**4;
   return [X+.099*widthFace*cos(a)*w,Y+1.61+reach*cos(theta)+dr,Z+.009+(anatomical?.124:.118)*sin(a)*w,.92+.123*wave,u*2,v*1.5]
 }
 sheet(veil||priest?16:locks,portrait&&!veil&&!priest?10:5,cap,hair,32,1);
 if(priest){
  form([[1.624+Y,.109,.127,X,Z],[1.635+Y,.114,.132,X,Z],[1.643+Y,.116,.133,X,Z],[1.661+Y,.115,.135,X,Z],[1.673+Y,.117,.136,X,Z],[1.689+Y,.114,.133,X,Z],[1.724+Y,.096,.112,X,Z],[1.749+Y,.059,.077,X,Z],[1.756+Y,.001,.001,X,Z]],[ivory,white,0xefe0c5,white,0xe8dbbd,white,ivory,white],custom?26:11,.011,21)
 }else if(veil){
   let n=portrait?28:11;
   sheet(n,portrait?14:6,(u,v)=>{
     let a=PI*(1.614*u-.307),forward=max(0,-sin(a)),s=smooth(.02,.26,v),q=smooth(.31,.73,v);
     let f=sin(a*8+1.7*v)+.55*cos(a*14-1.84*v)+.36*sin(a*22+3*v);
     let radius=.0001+.124*s+.132*q+.012*f*(.055+v);
     let h=1.762-.113*v-.456*v*v-.038*q*sin(PI*u)+.012*v*v*f;
     let px=X+radius*cos(a),pz=Z+(.024*s+radius)*sin(a)+.044*q;
     return [px,Y+h-forward*.015*(1-s)*s,pz-.071*(1-s)+.018*v*v*sin(2*t+u*PI),.99+f*.087,u*3.2,v*2.7]
   },i=>i===0||i===n-1?edge:i===1||i===n-2?tone(mantle,.76):mantle,i=>i===0||i===n-1?31:21);
 }else if(portrait){
   for(let i=0;i<26;i++){
     let k=i/26,start=.32+.18*cos(i*3.76);
     sheet(3,5,(u,v)=>{
       let at=k+(u-.5)*.055*(1-v**4)+.01*sin(v*5+i*3);
       let p=cap(at,mix(start,1.024+.021*sin(i*4),v)),a=TAU*at;
       let rise=.009*sin(u*PI)*sin(v*2.8)+.001;
       p[0]+=rise*cos(a);p[1]+=rise*(1-v);p[2]+=rise*sin(a);
       p[4]=u*.13+i*.3;p[5]=v*.65;return p
     },tone(hair,1.19+.16*sin(i*3.17)),32)
   }
 }
 // Tied wool fillet. Keep both loose ends in head space as he turns.
 if(guard){
  form([[1.607,.098,.114],[1.618,.108,.125],[1.637,.111,.13],[1.648,.108,.125],[1.654,.104,.118]].map(([h,a,b])=>[h+Y,a,b,X,Z+.004]),[0x854735,0xad6045,0x8f4c36,0xbf7951],26,.012,21);
  oval(X-.034,Y+1.626,Z+.131,.03,.025,.026,0x893e28,9);
  for(let k of [-1,1])sheet(4,8,(u,v)=>[X-.038+.041*v*k+.029*(u-.5),Y+1.627-(.157+.032*k)*v+.011*u*v,Z+.138+.049*v+.005*sin(6*u+v*8)+.022*v*sin(4*t+k)+.07*power*v],0xa85333,21)
 }
 let headEnd=dynamic.used;
