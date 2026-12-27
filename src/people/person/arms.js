 for(let s of [-1,1]){
   let u=-s*power*sin(stridePhase-.164),X=(veil?.156:.168)*s*body+roll;
   let shoulder=[X,1.353+up,.059*u+lean],arm=[s*.226*body+roll,1.194+up,.112*u+lean],elbow=[s*.236*body+roll,1.054+up+.02*abs(u),.174*u+.023+lean];
   let wrist=[s*.253*body+roll,.816+up+.103*abs(u),.301*u-.115+lean+.018*s*sin(t*.87+id)+.016*transfer];
   if(run){elbow[2]+=run*(.112*u+.061);wrist[1]+=run*(.214-.191*u);wrist[2]-=run*(.093+.077*u)}
   if(rider){
     arm=[s*.21+roll,1.198,-.081+lean];elbow=[s*.231+roll,1.082,-.139+lean];wrist=[s*.11,1.177+.013*sin(t*3+s)-.025*pose.power*cos(pose.cycle),-.39+lean*.38]
   }
   else if(s===1&&gesture>0){
    elbow[0]+=.132*gesture;elbow[1]+=.16*gesture;elbow[2]-=.105*gesture;
    wrist[0]+=gesture*(.149+.052*sin(t*5.2+id)-.137*voice);wrist[1]+=(.652-voice*(.212+.071*sin(5.7*t+id)))*gesture;wrist[2]-=(.131+.118*voice)*gesture
   }
   if(pose.busy){
    const f=pose.busy,w=t*(pose.role==='weaver'?2.5:3.1)+s;
    elbow[2]-=f*.145;wrist[1]+=f*(.286+.062*sin(w));
    wrist[0]+=f*(.13*cos(w)-s*.094);wrist[2]-=f*(.211+.043*sin(w))
   }
   if(guard&&s===1&&!rider&&!barefoot){
    elbow[0]+=.063;wrist[0]+=.092
   }
   // Blend the leading shoulder cap into the mantle as the arm swings.
   if(custom){
     oval(...shoulder,.083,.073,.085,cloth,10);
     limb(shoulder,elbow,.062,cloth,.058)
   }
   let sleeve=[];
   for(let [h,r,d,contrast]of [[-.182,.023,.044,.94],[-.125,.06,.079,.98],[0,.085,.098,1],[.25,.079,.095,.97],[.32,.084,.091,.92],[.46,.078,.09,.96],[.732,.074,.089,.985],[.839,.079,.087,1.02],[.89,.078,.089,.84],[.938,.077,.09,.99],[1,.08,.09,.97]]){
     let k=clamp(h,0,1),j=.5-abs(k-.5);
     let dx=mix(shoulder[0],elbow[0],k)+j*.018*s,dy=mix(shoulder[1],elbow[1],h),dz=mix(shoulder[2],elbow[2],k)+j*.012;
     sleeve.push([dy,r,d,dx,dz])
   }
   form(sleeve.reverse(),[tone(cloth,.96),hero?mantle:edge,tone(cloth,.81),cloth,cloth,cloth,tone(cloth,.96),cloth,cloth,cloth],custom?18:9,.059,21);
   let mid=[.5*(elbow[0]+wrist[0]),mix(elbow[1],wrist[1],.34),mix(elbow[2],wrist[2],.34)];
   if(priest||veil){
     limb(elbow,wrist,.076,cloth,.05);
     if(custom){
       oval(...elbow,.074,.069,.072,cloth,8);
       limb(wrist,wrist.map((v,i)=>mix(v,elbow[i],.085)),.052,edge,.052)
     }
   }
   else{
    limb(elbow,mid,.051,skin,.05);limb(mid,wrist,.05,skin,.031);
    if(custom)oval(...elbow,.048,.052,.051,skin,8);

   }
   // Rotate the palm into the prevailing gesture. The fingers bend from
   // knuckle through the two interphalangeal joints toward the reins.
   let wave=s===1?gesture:0,curlHand=rider?1:.23+.37*run+.09*sin(t*3+s);
   let spreadHand=wave*.82;
   let wristAxis=atan2(elbow[2]-wrist[2],elbow[1]-wrist[1]);
   let pitch=rider?1.26:mix(clamp(wristAxis,-.37,2.19),2.74-.49*voice,wave);
   let center=[wrist[0],wrist[1],wrist[2]];
   let palm=(l,w,z)=>{
     let a=z*cos(spreadHand)+w*sin(spreadHand),b=w*cos(spreadHand)-z*sin(spreadHand);
     return [center[0]+s*b,center[1]-l*cos(pitch)-a*sin(pitch),center[2]-l*sin(pitch)+a*cos(pitch)]
   };
   let p=palm(.039,0,0);
   if(pose.courier&&s===-1){
    const [x,y,z]=p;
    oval(x-.062,y-.112,z,.146,.138,.137,0x17579b,16);
    for(let j=0;j<6;j++){
     let pt=a=>[x-.06+.146*cos(a),y-.11+.133*sin(a)*cos(j*.57),z+.139*sin(a)*sin(.57*j)];
     for(let i=0;i<17;i++)beam(pt(i*TAU/17),pt((i+1)*TAU/17),.009,j%2?0x498fc3:0x2968a6,21,4)
    }
   }
   oval(...p,.031+.012*wave,.046,.041,skin,custom?9:6);
   if(custom){
     for(let j=0;j<4;j++){
       let base=(j-1.5)*.019,p0=palm(.058,.004,base),len=[.075,.084,.079,.064][j];
       let bend=curlHand*(1-.8*wave)+.045*j,ang=-.1+.32*bend,h=.058,l=.004;
       for(let i=0;i<3;i++){
         ang+=[.27,1.72,.81][i]*bend;
         h+=len*[.51,.31,.18][i]*cos(ang);
         l-=len*[.51,.31,.18][i]*sin(ang);
         let p1=palm(h,l,base*(1+wave*(i+1)*.123));
         beam(p0,p1,.0104-i*.0011,skin,23,6,i===2?.003:.0096-i*.001);p0=p1
       }
     }
     let thumb=palm(.049,-.017,-.045);
     beam(palm(.014,0,-.016),thumb,.019,skin,23,7,.013);
     beam(thumb,palm(.081,-.034,-.05-.022*wave),.014,skin,23,7,.007)
   }else limb(p,palm(.117,-.009,.002),.03,skin,.018)
 }
