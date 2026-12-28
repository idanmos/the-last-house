 // The chin opens in time with conversational syllables. The entire neck
 // below the jaw stays anchored to the collar as the eyes follow a visitor.
 const portrait=custom;
 const sculpt=portrait&&(typeof smallHead!=='undefined'&&economy()&&!hero&&!voice&&!pose.nearFace?smallHead:faceSculpt);
 const anatomical=sculpt&&sculpt.headRig===2;

 const syllable=voice*max(0,.34+.39*sin(22*t+id)+.26*sin(34*t+id*3)+.11*cos(8*t));
 const jaw=.009*syllable,smile=.001+.0028*voice+.0013*sin(.92*t+id);
 let X=roll,Y=up+.014+(pose.nod||0)*.43,Z=lean-.018;
 let neck=veil?.053:.061;
 form([[1.435+up,.082,.071,X,Z+.013],[1.478+up,neck,.06,X,Z+.017],[1.562+Y,neck,.067,X,Z+.009]],skin,custom?19:9);
 let headStart=dynamic.used;
 // Parametric strips carry smooth per-vertex lighting, even where the fold
 // density is reduced. The tangent order determines the surface orientation.
 function sheet(cols,rows,pt,color,texture,dir=1){
   let grid=[];
   for(let j=0;j<=rows;j++){
    let row=[];for(let i=0;i<=cols;i++)row.push(pt(i/cols,j/rows,i,j));
    grid.push(row)
   }
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     let a=grid[j][max(0,i-1)],b=grid[j][min(cols,i+1)],c=grid[max(0,j-1)][i],d=grid[min(rows,j+1)][i];
     let u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],l=d[0]-c[0],m=d[1]-c[1],n=d[2]-c[2];
     let x=v*n-w*m,y=w*l-u*n,z=u*m-v*l,f=dir/(sqrt(x*x+y*y+z*z)||1);
     grid[j][i][6]=normalKey(x*f,y*f,z*f)
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     let a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i],col=typeof color==='function'?color(i,j):color;
     face(a,dir>0?b:d,c,dir>0?d:b,col,typeof texture==='function'?texture(i,j):texture)
   }
 }
 const widthFace=veil?.94:1+.07*cos(id*1.491),browLift=.0018*sin(t*.89+id)+voice*.003*sin(7*t+id);
 const mouth=1.522+.002*cos(id*1.58);
 if(portrait){
  const {b,temp}=sculpt;
  const blink=1-smooth(.976,.998,sin(t*1.66+id*4.77));
  let red=(skin>>16)/201,green=(skin>>8&255)/201,blue=(skin&255)/201;
  for(let i=0,j=0;i<b.length;i+=9,j+=10){
    let w=b[i],h=b[i+1],d=b[i+2],r=abs(w);
    let chin=smooth(1.567,1.478,h),brow=smooth(1.605,1.626,h);
    let lip=smooth(1.536,1.514,h)*smooth(-.056,-.096,d);
    let nose=smooth(.027,.011,r)*smooth(1.535,1.55,h)*smooth(1.597,1.569,h);
    let cheek=smooth(1.53,1.553,h)*smooth(1.58,1.563,h)*smooth(.039,.076,r);
    let shade=1-.16*smooth(1.631,1.67,h)-.16*chin*clamp((d+.083)*14,0,1)-.08*cheek;
    temp[j]=X+w*(widthFace+chin*(veil?-.081:.111*sin(id*5.91))+.03*brow-.076*cheek);
    temp[j+1]=Y+h+.009*chin*cos(id*2.149)-jaw*lip;
    temp[j+2]=Z+d+.003*chin*sin(id*4.85)+.002*cheek+.006*nose*cos(id*3.77);
    if(anatomical&&d<-.061){
      // Move the actual lid loops and lower lip. Keep the cheek, nasal bridge
      // and upper lip anchored as the mandible opens.
      if(blink<1&&r<.062&&h>1.563&&h<1.606){
        const influence=(1-blink)*smooth(.019,.007,abs(h-1.584))*smooth(.024,.014,abs(r-.034))*smooth(-.07,-.097,d);
        temp[j+1]+=(1.583-h)*influence;
        temp[j+2]-=.0011*influence
      }
      if(h<1.54&&r<.055){
        const v=smooth(.05,.023,r)*smooth(-.075,-.106,d),part=smooth(1.523,1.521,h);
        temp[j+1]+=v*(jaw*(lip-part)+smile*min(1,r*r/.000652)*smooth(.022,.006,abs(h-1.522)));
      }
    }
    temp[j+3]=w*10;temp[j+4]=h*9;
    temp[j+5]=red*b[i+6]*shade;temp[j+6]=green*b[i+7]*shade;temp[j+7]=blue*b[i+8]*shade;
    temp[j+8]=23;temp[j+9]=normalKey(b[i+3],b[i+4],b[i+5])
  }
  emitSculpt(sculpt);
  let gaze=.0015*sin(t*.77+id)+.0013*sin(t*2+id);
  for(let s of [-1,1]){
   if(anatomical){
     // A curved eye behind the open rim of the eyelids. The skin occludes
     // the iris when the head turns or the lids close.
     const eye=X+s*.034*widthFace,iy=Y+1.5844,iz=Z-.08285;
     function cornea(x,y){
       return iz-sqrt(max(.000001,.000306-x*x-y*y))
     }
     sheet(16,8,(u,v)=>{
       const x=(u-.5)*.034,y=(v-.5)*.017;
       return [eye+x,iy+y,cornea(x,y)]
     },0xcfb899,23,-1);
     if(blink>.1){
       sheet(16,4,(u,v,i,j)=>{
         const a=TAU*u,r=[0,.0028,.0038,.0052,.0059][j],l=gaze+r*cos(a),h=r*sin(a);
         return [eye+l,iy+h,cornea(l,h)-.00028]
       },(i,j)=>j===0?0x1b110a:j===3?0x271910:tone(id%7===1?0x765531:0x553825,.92+.12*cos(i*3.78)),23,-1);
       if(blink>.55)oval(eye+gaze+.0018,iy+.0018,cornea(gaze+.0018,.0018)-.00046,.00083,.00079,.00044,white,5)
     }
     sheet(16,3,(u,v)=>{
       const h=1.6005+.005*sin(PI*u)-.0016*u+browLift*(1-u)+.0005*sin(43*u+v+id);
       const depth=.115-.011*u-.014*u*u-.005*u**6;
       return [X+s*(.013+.05*u)*widthFace,Y+h+(v-.5)*(.0015+.0046*smooth(0,.105,u)+.0018*sin(PI*u)-.0055*u**2),Z-depth-.001*sin(v*PI),1.12+.31*cos(80*u+v*2),u*.9,v*.19]
     },hair,32,-s);
     continue
   }
   const lid=(u,v)=>{
    let a=sin(PI*u),k=v<.5?-.0032:.0046;
    return [X+s*(.018+.034*u)*widthFace,Y+1.583+.0019*u+a*k*blink,Z-.104+.012*u*u-.003*a]
   };
   sheet(10,3,(u,v)=>{
     let p=lid(u,0),q=lid(u,1);p[1]=mix(p[1],q[1],v);p[2]-=.0014*sin(PI*v);
     return p
   },0xdbc5a7,0,-s);
   let iris=X+s*.035*widthFace+gaze;
   if(blink>.12){
     oval(iris,Y+1.584,Z-.1045,.006,.0051*blink,.0033,id%7===1?0x684525:0x4a3021,9);
     oval(iris,Y+1.5845,Z-.1073,.0033,.0039*blink,.0015,0x160e0a,7);
     if(blink>.65)oval(iris+.0017,Y+1.586,Z-.109,.00115,.0012,.0007,white,5)
   }
   for(let side of [-1,1])sheet(10,2,(u,v)=>{
     let p=lid(u,side);p[1]+=v*side*(.001+.004*sin(PI*u));p[2]+=.003*v*v-.0016;
     return p
   },(i,j)=>j?skin:side===1?hair:tone(skin,.63),23,-s*side);
   sheet(8,2,(u,v)=>{
     let h=1.6+.005*sin(PI*u)-.002*u+browLift*(1-u);
     return [X+s*(.014+.047*u)*widthFace,Y+h+(v-.5)*(.007+.002*sin(PI*u)-.006*u**3),Z-.107+.024*u*u-.001*sin(v*PI)]
   },hair,32,-s);
   oval(X+.011*s,Y+1.543,Z-.117+.004*cos(id*3.77),.003,.0018,.003,0x582e1f,6)
  }
  // Cupid's bow, moist lower lip, recessed oral cavity and a line of teeth.
  if(anatomical){
    if(jaw>.001)sheet(16,3,(u,v,i,j)=>{
      const k=2*u-1,w=1-k*k,h=1.522+smile*k*k+.009*smooth(1.567,1.478,1.522)*cos(id*2.149);
      return [X+.024*k*widthFace,Y+h+w*[.0025,-.001,-min(.003,jaw*.43),-jaw-.002][j],Z-.108+.007*k*k+.003*smooth(1.567,1.478,1.522)*sin(id*4.85)]
    },(i,j)=>j===1&&jaw>.003&&i>2&&i<13?0xceae91:0x3c1914,23)
  }else sheet(16,6,(u,v,i,j)=>{
    let k=2*u-1,w=1-k*k,h=mouth+smile*k*k;
    let dy=[.004+.002*sin(abs(k)*6),.002,.0007,-jaw*.22,-jaw-.0007,-jaw-.0038,-jaw-.006][j];
    let deep=[.108,.114,.113,.112,.112,.114,.106][j];
    return [X+.027*k*widthFace,Y+h+w*dy,Z-deep+.009*k*k]
  },(i,j)=>[0x904735,0x853c33,jaw>.003&&i>3&&i<12?0xe6c7a8:0x512820,0x3c1c18,0xa85543,0xb36550][j],23)
 }else{
  form([[1.477+Y,.034,.045,X,Z-.052],[1.505+Y,.064,.079,X,Z-.031],[1.554+Y,.079,.099,X,Z-.012],[1.603+Y,.089,.106,X,Z],[1.65+Y,.087,.107,X,Z],[1.703+Y,.063,.08,X,Z]],skin);
  for(let s of [-1,1]){
   oval(X+s*.085,Y+1.561,Z+.004,.015,.032,.018,skin,5);
   oval(X+s*.036,Y+1.584,Z-.103,.016,.005,.006,0xdbbe9c,5);
   oval(X+s*.036,Y+1.584,Z-.108,.006,.005,.003,0x342219,5);
   limb([X+s*.015,Y+1.601,Z-.108],[X+s*.055,Y+1.606,Z-.092],.005,hair,.003)
  }
  limb([X,Y+1.598,Z-.102],[X,Y+1.549,Z-.127],.008,skin,.015);
  oval(X,Y+1.522-jaw*.5,Z-.111,.026,.003+jaw*.5,.004,0x783930,7)
 }
 if(beard){
   let len=hero?guard?.016:.031:.006+id%4*.014;
   sheet(portrait?41:15,portrait?7:4,(u,v)=>{
     let a=2*u-1,b=abs(a),f=cos(a*1.57),ripple=sin(u*114+v*2)+.45*cos(227*u-v*3);
     let h=mix(anatomical?1.51+.068*b**2.24+.021*smooth(.78,.9,b)-.006*smooth(.9,1,b)+.004*sin(14*a)*b+.0016*ripple:1.51+.077*b**3+.006*sin(14*a)*b,1.469-len*f+.034*b*b,v);
     let d=.113-.052*b*b-.060*b**6-.049*v**4+.006*sin(PI*v);
     if(anatomical){
       const taper=1-.32*v*v,side=(.072+.007*b**6+.013*smooth(.78,1,b)*(1-v)**2)*sin(a*1.51)*taper;
       const dome=.115-.033*b*b-.033*b**4-.006*b**9-.055*v**3*(1-.55*b*b)+.004*sin(PI*v)-.009*smooth(.86,1,b)*(1-v)**2;
       const thickness=1.04+.24*ripple-.14*v+.16*sin(141*u+3*v);
       return [X+side*widthFace,Y+h-.58*jaw+.002*ripple*v,Z-dome-.002*ripple,thickness,u*2.3,v*.86]
     }
     return [X+.084*sin(a*1.52)*widthFace*(1-.26*v*v),Y+h-.44*jaw+.002*ripple*v,Z-d-.002*ripple,1+.12*ripple-.15*v,u*2.3,v*.82]
   },hair,32);
   if(anatomical)for(let s of [-1,1])sheet(9,6,(u,v)=>{
     let z=-.065+.013*u+.03*v+.01*u*v+.009*sin(v*PI)+.0008*sin(22*v+u),rad=.074+.006*u+.015*sin(v*PI*.64)+.001*sin(42*u+v*3);
     return [X+s*rad*widthFace,Y+1.566+.061*v+.002*sin(36*u)*v,Z+z,.89+.19*sin(34*u+v),u*.23,v*.36]
   },hair,32,-s);
   if(anatomical)sheet(38,4,(u,v)=>{
     let a=2*u-1,b=abs(a),f=cos(a*1.57),ripple=sin(u*114+2)+.45*cos(227*u-3);
     let d=.115-.033*b*b-.033*b**4-.006*b**9-.055*(1-.55*b*b);
     let h=1.469-len*f+.034*b*b-.58*jaw+.002*ripple;
     return [X+(.072+.007*b**6)*sin(a*1.51)*.68*widthFace*(1-.38*v),Y+h+.07*v**1.7,Z-(d+.002*ripple)*(1-v),.84-.29*v,u*2.3,.86+v*.18]
   },tone(hair,.92),32,-1);
   else if(portrait)sheet(18,3,(u,v)=>{
     let k=2*u-1,f=abs(k);
     return [X+k*.071*widthFace*(1-.25*v),Y+1.471-len*(1-f)+.03*f*f+.039*v-.41*jaw,Z-.075*(1-.8*v)+.062*f*f,1-.32*v,u,v]
   },tone(hair,.89),32,-1);
   for(let s of [-1,1])sheet(portrait?14:6,portrait?4:2,(u,v)=>{
     let a=u+.15*v*u;
     if(anatomical){
       const h=1.537-.019*a**1.42-.008*v-.004*sin(u*PI)*v-.005*v*u;
       return [X+s*(.041*a)*widthFace,Y+h-.0009*sin(32*u+v),Z-.117+.011*a*a-.003*sin(v*PI)+.002*a-.001*cos(34*u+v),.92+.2*sin(44*u),u*.64,v*.28]
     }
     return [X+s*(.0007+.043*a)*widthFace,Y+1.539-.016*a**1.25-.009*v-.006*sin(u*PI)*v-.005*v*u,Z-.115+.01*a*a-.004*sin(v*PI),.9+.17*sin(38*u),u*.6,v*.27]
   },hair,32,s)
 }
