 // Fit a woven tunic around the moving thighs, calves and waist.
 let prev;
 const width=custom?42:18,twist=roll*.93+.066*step+.012*transfer;
 const under=hero?guard?0xba7952:0x66472c:priest?0xcdb383:tone(mantle,.86);
 const rings=[[hem,.226,.179,cloth],[hem+.012,.226,.179,under],[hem+.023,.226,.179,cloth],[hem+.036,.225,.179,edge],[hem+.052,.223,.172,cloth],
  [mix(hem,.802,.49),.212,.166,cloth],[.784,.203,.152,cloth],[.889,.19,.139,cloth],[.962,.166,.12,cloth],
  [1.007,.151,.116,cloth],[1.049,.181,.142,cloth],[1.072,.18,.127,cloth],[1.119,.172,.129,cloth],[1.225,.192,.134,cloth],[1.32,.211,.142,cloth],[1.379,.225,.119,cloth],
  [1.425,.181,.099,cloth],[1.45,.107,.082,cloth],[1.46,.081,.071,under],[1.461,.067,.063,edge]];
 for(let [h,rx,rz,col] of rings){
  let ring=[],k=clamp((.931-h)/(.931-hem),0,1),a=clamp((h-1)/.44,0,1);
  for(let j=0;j<=width;j++){
    let th=TAU*j/width,u=cos(th),v=sin(th);
    let phase=th+.13*sin(th*2+h)+h*.18+.028*k*sin(t*3+th*4);
    let pleat=sin(phase*11+.32*sin(5*th)+h*2)*.034+.014*cos(phase*17-h*4)+.032*sin(th*6+4.2*h);
    let creases=(1-k)*.014*sin(h*64+3*u+6*v)*smooth(1.25,1.04,h);
    if(rider&&h<1.046){let w=clamp((1.012-h)/.39,0,1);rx=.16+.303*w;rz=.12+.202*w}
    let sweep=mix(feet[0].knee[2],feet[1].knee[2],u*.5+.5),spread=abs(feet[0].knee[2]-feet[1].knee[2])*.31;
    let swing=rider?-.093*k:k*(.66*sweep+v*spread+.07*power+.031*run);
    let flared=k*k*(.014*sin(t*2.3+th*4+step)+.018*breeze(t)+.029*run);
    let radius=1+pleat*(1.16-.39*a)+creases;
    let drape=.021*k*sin(3*th+step)+.011*k*sin(5*th+.8*stridePhase)*power-.012*u*step*a;
    let ox=rx*u*radius*(h<.93?max(1,body):body)+roll*a+.009*k*transfer;
    let oz=rz*v*radius+swing+lean*a-twist*u*a+flared;
    if(!rider&&h<.882)for(let {hip,knee,ankle} of feet){
      let dy=h+up*(1-.54*k)+drape;
      let low=dy<knee[1]?ankle:knee,high=dy<knee[1]?knee:hip;
      let at=clamp((dy-low[1])/max(.01,high[1]-low[1]),0,1);
      let dx=ox-mix(low[0],high[0],at),mid=mix(low[2],high[2],at),rad=.086+.014*smooth(.51,.85,h);
      if(abs(dx)<rad+.075){
        let reach=sqrt(max(0,rad*rad-dx*dx))+.017,weight=1-smooth(rad,rad+.075,abs(dx));
        oz=mix(oz,v<0?min(oz,mid-reach):max(oz,mid+reach),weight)
      }
    }
    ring.push([ox,h+up*(1-.54*k)+drape,oz,.973+pleat*1.45+creases*2-.112*smooth(.05,0,abs(.975-h)),j/width*4.5,h*3.82])
  }
  if(prev)for(let i=0;i<width;i++){
    let dyed=!priest&&id%4!==1&&h>1.045&&h<1.438&&i%(width/2)===round(width*.157);
    face(prev[i+1],prev[i],ring[i],ring[i+1],dyed?under:col,dyed||col===under?31:21)
  }
  prev=ring
 }
 form([[.941+up,.182*body,.14],[.952+up,.183*body,.141],[.975+up,.182*body,.139],[1.006+up,.176*body,.137],[1.019+up,.179*body,.139]],[tone(belt,.74),belt,tone(belt,1.09),tone(belt,.79)],g,.019,priest?21:30);
 if(custom&&!priest){
   let point=i=>[.057*body+.037*cos(TAU*i/14),.979+up+.032*sin(TAU*i/14),-.137+.008*cos(TAU*i/14)];
   for(let j=0;j<14;j++)beam(point(j),point(j+1),.005,0xb7844a,29,5)
 }
