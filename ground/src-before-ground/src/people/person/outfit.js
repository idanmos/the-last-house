 if(guard){
  // Wide belt, a doubled woven shoulder panel and a strong bound edge.
  form([[.916+up,.199,.16],[.93+up,.198,.157],[.98+up,.195,.15],[1.035+up,.194,.155],[1.044+up,.195,.159]],[0x3a211c,0x723a22,0x593226,0xac723f],30,.016,30);
  for(let s of [-1,1]){
   sheet(14,16,(u,v)=>{
    const a=(v-.5)*PI*1.12,r=.155-.031*u;
    return [roll+s*(.081+.176*u),1.313+.155*cos(a)-.041*u+up+.005*cos(34*u),lean+sin(a)*r-s*twist*u,1+.079*cos(42*u),u,v*2]
   },(i,j)=>i===0||i===13||j===0||j===15?0xaa7747:i===2?0x703725:0x593423,30,s)
  }
 }
 if(!priest&&!veil&&(hero||id%4!==0)){
  // Folded mantle. Tuck the front at the waist and let the loose back
  // and individual threads follow the hips with a phase delay.
  const n=custom?30:10;
  for(let sign of [-1,1]){
    let back=sign===1;
    function shawl(a,v){
      // The two panels share the exact same curved seam over the clavicle.
      let spread=smooth(.09,.83,v),drop=smooth(.13,1,v);
      let first=(hero?-.286:-.258)+.043*smooth(0,.46,v)-(back?.026:-.064)*drop;
      let last=-.078+(hero?(guard?.323:.288):.263)*spread;
      let xx=mix(first,last,a)*body;
      let arc=a+.037*sin(a*PI)*sin(2.3*v+.61)+.019*v*sin(4*a+t*1.7);
      let fold=sin(arc*TAU*7+v)*.008+cos(arc*21+v*2.2)*.009+.004*sin(arc*TAU*12+v*2);
      let top=1.414+.055*a+.015*sin(PI*a)-.037*(1-a)**4;
      let base=back&&guard&&!rider?.69+.061*a-.08*sin(PI*a):back?(rider?.735+.09*a:.456+.444*a-.067*sin(PI*a)):.928+.049*a-.036*sin(PI*a);
      let h=top-.07*smooth(.014,.227,v)-(.407-.023*a)*smooth(.08,.93,v);
      h+=smooth(.54,1,v)*(base-(top-.477+.023*a));
      let across=clamp((h-.97)/.41,0,1),loose=back?smooth(.49,1,v):0;
      let drift=loose*(.021*breeze(t)*sin(t*2.28+a*4)+.03*step+.058*run+.065*power+.143*(pose.power||0)+.043*(pose.power||0)*sin(v*6+a*4-t*5));
      let depth=.157+fold+.019*sin(PI*a)-.022*smooth(.115,.248,abs(xx));
      depth+=.113*loose+.043*loose*power;
      let dz=sign*depth*sin(1.57*clamp(v/.254,0,1));
      if(!back)dz+=(hero?-.016:.079)*smooth(.76,1,v);
      let z0=lean*across-twist*xx*across*4.5+dz+drift;
      return [xx+roll*across-(rider?.05:0)*loose,h+up+.009*v*sin(a*18+t*2)+fold*.28-.014*xx*step*across,z0,.946+fold*6.4-.059*cos(arc*58+v)+.033*cos(v*24),a*2.32,v*3.46]
    }
    let levels=custom?[0,.05,.105,.148,.2,.256,.342,.416,.502,.595,.69,.777,.855,.89,.909,.946,.96,.985,1]:[0,.1,.21,.36,.52,.7,.9,.95,1];
    const last=levels.length-1;
    sheet(n,last,(a,v,i,j)=>shawl(a,levels[j]),
     (i,j)=>i===n-1||j===last-2||j===last-4||i===0?edge:j===last-1?tone(mantle,.77):mantle,
     (i,j)=>i===n-1||j===last-3?31:21,-sign);
    if(hero){
      // Four loose corners, attached to the moving cloth at the seam.
      for(let edgeIndex of [0,1]){
       const start=shawl(edgeIndex,1),side=edgeIndex?1:-1;
       let point=(u,k)=>[start[0]+(side*.023+.013*sin(2.56*t+sign)+k*.0039)*u+.002*sin(k+u*32),
        start[1]-u*(.163+.008*k)+u*u*(.027*power+.017*run),
        start[2]+sign*(.016*u+.003*cos(k+u*27))+.009*u*sin(4*t+k)+power*(.078+.046*run)*u*u];
       for(let j=0;j<4;j++)beam(point(j*.12,0),point((j+1)*.12,0),.0073,j===1?0x315a78:0xe3d5ab,21,6,.0051);
       for(let k=-2;k<=2;k++)for(let j=0;j<3;j++)
         beam(point(.48+j*.17,k),point(.65+j*.17,k),.0032,k===1?0x346694:0xf5e5ba,21,4,.0022)
      }
      if(back&&sealWon){
       let [u,h,d]=shawl(.74,.515);
       oval(u,h,d+.024,.049,.046,.013,0xb77a36,14);
       for(let s of [-1,1])oval(u+.012*s,h+.008,d+.04,.012,.02,.006,glint,8);
       oval(u,h-.017,d+.04,.009,.011,.005,0x683520,7)
      }
    }
    if(custom&&back)for(let j=0;j<=n;j++){
      let p=shawl(j/n,1),b=[p[0]+.004*sin(1.55*j),p[1]-.013,p[2]+.004];
      let tip=[b[0]+.007*sin(t*3+j*.34),b[1]-.025-.01*cos(3*j),b[2]+.011*sin(t*3+j*.8)+.022*power];
      beam(p,b,.0043,hero?mantle:edge,21,4,.005);beam(b,tip,.0047,hero||j%3===0?mantle:edge,21,4,.0011)
    }
    if(custom&&!back){
      let [u,h,d]=shawl(.62,.259);
      oval(u,h,d-.023,.025,.026,.009,glint,12);
      oval(u,h,d-.031,.017,.018,.006,0x964c2c,10);
      oval(u,h,d-.037,.008,.008,.004,glint,8)
    }
  }
 }
 if(!barefoot&&(hero||pose.kind==='merchant'||id%5===0)){
   let prev;
   const sway=.022*step+.009*sin(t*2.55+id),lift=(rider?.135:0)+up;
   for(let j=0;j<=19;j++){
    let a=j/19,G=.14-.33*a+roll*(1-a),depth=-.015+.156*sin(1.57*clamp(a/.24,0,1))+.055*sin(PI*a)+.006*cos(a*38)+lean*(1-a)+a*a*(.092+.093*power+.056*run)-.044*rider*a;
    let H=1.425-.432*a-.019*(1-smooth(0,.13,a))+up+(lift-up)*a,pt=d=>[G+d*.023,H-d*.018,depth,.96,d*.062,a*2.5];
    let left=pt(-1),right=pt(1);
    if(prev){
     face(prev[0],left,right,prev[1],0x63321e,30,1,[.06,.07,.995]);
     for(let i=0;i<2;i++)beam(prev[i],i?right:left,.0033,0x976039,30,4)
    }
    prev=[left,right]
   }
   let d=prev[0][2]-.017,k=-.198+sway;
   form([[.819+lift,.047,.022,k,d],[.837+lift,.096,.046,k,d],[.882+lift,.12,.06,k,d],[.968+lift,.123,.053,k,d],[1.041+lift,.081,.044,k,d],[1.053+lift,.048,.012,k,d]],0x71391d,g,.025,30);
   form([[.924+lift,.047,.024,k,d+.062],[.95+lift,.112,.034,k,d+.044],[1.019+lift,.125,.052,k,d+.017],[1.053+lift,.092,.028,k,d]],0x98532d,g,.012,30);
   for(let i=0;i<15;i++)oval(k+.106*cos(PI*i/14),lift+.964-.032*sin(PI*i/14),d+.076,.003,.002,.003,0xd9a86c,4);
   oval(k,.946+lift,d+.088,.015,.015,.006,glint,9);
   if(hero&&typeof parcelState!=='undefined'&&parcelState>=3){
     for(let i=0;i<6;i++){
       let a=i*TAU/6;
       oval(k-.066+.014*cos(a),.961+lift+.014*sin(a),d+.083,.009,.013,.006,i%2?0xf5cf74:0xb7683d,6)
     }
     oval(k-.066,.961+lift,d+.09,.009,.009,.007,glint,9)
   }
   if(hero&&typeof threadWon!=='undefined'&&threadWon){
    for(let i=0;i<6;i++)beam([k,.946+lift,d+.09],[k+.014*sin(t*3+i)+.007*(i-3),.824+lift+.01*cos(i),d+.101+.046*power],.006,i%2?0x316996:0x579fd1,21,5)
   }
 }
 // One closed costume prop in character space. Its silhouette follows the hip,
 // with a smaller, flatter swing while the rider is seated.
 if(guard&&!barefoot){
   const bounce=rider?.03*(pose.power||0)*cos(pose.cycle):.071*step+.013*transfer;
   const angle=(rider?1.079:.57+.18*run)+bounce,ca=cos(angle),sa=sin(angle);
   const outer=rider?.382:.244,sideways=rider?.202:.143+.024*sin(t*2.31)*power;
   const point=(v,u=0,w=0)=>[outer+sideways*v+w+roll*.19,.985+up-v*ca+u*sa,(rider?.018:-.049)+v*sa+u*ca+.02*step];
   const trim=0xbc894b, leather=0x5c3022;
   function band(start,stop,r,d,color,material,ratio=1){
    const ring=(a,v,k)=>point(v,r*cos(a)*k,d*sin(a)*k);
    for(let j=0;j<12;j++){
     const a=TAU*j/12,b=TAU*(j+1)/12;
     face(ring(a,start,1),ring(a,stop,ratio),ring(b,stop,ratio),ring(b,start,1),color,material)
    }
   }
   for(let j of [0,1]){
    let a=[.152+roll*.17,.982+up,.089*(j?1:-1)],b=point(.043+.111*j,.003,-.013);
    beam(a,b,.021,leather,30,8);
    band(.031+.111*j,.059+.111*j,.051,.024,0x8c5936,30);
    oval(...point(.044+.111*j,0,.025),.007,.009,.009,trim,7)
   }
   band(-.019,.576,.049,.021,leather,30,.72);
   band(.576,.647,.0353,.015,0x74402b,30,.13);
   for(let j of [-1,1]){
    beam(point(.001,.045*j),point(.571,.033*j),.0049,0x9a5a34,30,5,.003);
    beam(point(.005,.027*j,.017),point(.576,.019*j,.013),.002,0xb97a45,30,4)
   }
   band(-.023,.008,.054,.025,trim,29,.97);
   band(.525,.537,.039,.019,trim,29);
   band(.575,.644,.037,.017,trim,29,.28);
   oval(...point(.646),.011,.012,.012,trim,8);
   band(-.06,-.026,.065,.035,0x513124,30,.86);
   band(-.066,-.057,.062,.034,trim,29);
   band(-.066,-.084,.06,.032,0x7b462a,30,.42);
   for(let j=0;j<5;j++){
    let v=-.084-.024*j;
    band(v,v-.02,.026,.022,0x603524,30,.89);
    band(v-.02,v-.024,.024,.021,j%2?0xa27a4d:0x352118,30)
   }
   oval(...point(-.226),.039,.044,.043,0x77482a,13);
   band(-.234,-.222,.044,.039,trim,29);
   oval(...point(-.267),.013,.012,.013,trim,9)
 }
