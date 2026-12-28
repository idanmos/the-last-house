 // Position each planted foot in travelled metres, solve knee in the
 // sagittal plane and roll the sole from the heel onto the toes.
 const feet=[],span=hero?mix(1.48,2.47,smooth(1.4,4.5,pose.pace||0)):1.39;
 for(let s of [-1,1]){
   let u=((stridePhase/TAU+(s===1?.25:.75))%1+1)%1,stance=mix(.565,.333,run);
   let sweep=clamp((u-stance)/(1-stance),0,1),flight=sin(PI*sweep);
   let side=s*(.099+.026*(1-power))+.011*transfer;
   let zf=(u<stance?u-stance*.5:stance*.5*cos(PI*sweep))*span*power+.063*s*still;
   let lift=flight**1.32*power*(.131+run*.246);
   let footRoll=power*(.17*smooth(.82,1,sweep)-.57*flight+.17*(1-smooth(0,.116,u))-.34*smooth(stance-.125,stance,u)*(1-smooth(0,.22,sweep)));
   if(!rider){
     const probe=at=>height(x+scale*(cos(ang)*side-sin(ang)*at),z+scale*(sin(ang)*side+cos(ang)*at),y);
     let heel=probe(zf+.042),toe=probe(zf-.151);
     lift+=clamp((max(heel,toe)-y)/scale,-.28,.296)+max(0,-footRoll)*.146;
     if(abs(toe-heel)<.071)footRoll+=(toe-heel)*3.7
   }
   let ankle=[side,.083+lift,zf],hip=[s*.102,.859+up,.022*s*step],knee;
   let dh=hip[1]-ankle[1],dz=ankle[2]-hip[2],L=max(.06,hypot(dh,dz));
   let bend=sqrt(max(.0005,(.396+.01*run)**2-.25*L*L));
   knee=[side+.008*s,(hip[1]+ankle[1])*.5-bend*dz/L,(hip[2]+zf)*.5-bend*dh/L];
   if(rider){
    side=s*(.412+.008*sin(t*2+s));lift=.153+.022*pose.power*sin(pose.cycle+.75)+.012*sin(t*2.2+s);
    zf=-.063+.032*sin(2*t)+.036*pose.power*cos(pose.cycle-1.22);
    ankle=[side,.084+lift,zf];knee=[s*.407,.572,-.309];footRoll=.095;
    form([[.502,.075,.083,s*.409,-.283],[.542,.087,.091,s*.412,-.293],[.572,.09,.096,s*.403,-.299],[.633,.098,.113,s*.388,-.272],[.722,.127,.145,s*.326,-.167],[.861,.113,.137,s*.188,0]],[mantle,edge,cloth,cloth,cloth],16,.034,21)
   }
   feet.push({side,zf,knee,hip,ankle,lift});
   if(!rider&&knee[1]<hem+.082){
     let a=clamp((hem+.091-knee[1])/(hip[1]-knee[1]),.05,1);
     limb(knee.map((k,i)=>mix(k,hip[i],a)),knee,.073,skin,.06)
   }
   let calf=[side,mix(knee[1],ankle[1],.33),mix(knee[2],zf,.33)+.018];
   if(rider||calf[1]<hem+.076)limb(knee,calf,.057,skin,.061);
   limb(calf,ankle,.061,skin,.032);
   if(custom&&(rider||knee[1]<hem+.088))oval(...knee,.061,.073,.065,skin,9);
   const startFoot=dynamic.used;
   form([[.01+lift,.052,.116,side,zf-.052],[.04+lift,.056,.119,side,zf-.052],[.077+lift,.046,.08,side,zf-.014],[.116+lift,.032,.038,side,zf]],skin,custom?12:7);
   if(custom||barefoot)for(let j=0;j<5;j++)oval(side+s*(j-2)*.018,lift+.031,zf-.167+j*.006,.012,.016,.027-j*.0017,skin,5);
   if(!barefoot){
    form([[.002+lift,.059,.141,side,zf-.057],[.013+lift,.062,.145,side,zf-.057],[.025+lift,.061,.144,side,zf-.057]],[0x41281d,0x86522f],custom?14:7,0,30);
    for(let d of [-1,1]){
      let b=[side+.055*d,lift+.026,zf-.136],q=[side-.023*d,lift+.081,zf-.052],tip=[side-.05*d,lift+.035,zf+.009];
      limb(b,q,.012,0x5c321e);limb(q,tip,.012,0x593422);
      if(custom)limb(tip,[side+.032*d,lift+.109,zf+.026],.008,0x69391d)
    }
    if(custom)form([[lift+.102,.041,.047,side,zf],[lift+.115,.042,.047,side,zf]],0x5c321f,12,0,30)
   }
   for(let i=startFoot;i<dynamic.used;i+=10){
     let a=dynamic.v,dy=a[i+1]-ankle[1],dz=a[i+2]-zf;
     a[i+1]=ankle[1]+dy*cos(footRoll)-dz*sin(footRoll);
     a[i+2]=zf+dy*sin(footRoll)+dz*cos(footRoll)
   }
 }
