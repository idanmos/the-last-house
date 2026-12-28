function person(x,y,z,ang,stridePhase,power,scale,c,hero,t,id=0,pose={}){
 let i0=dynamic.used,rider=!!pose.rider,gesture=pose.wave||0;
 const voice=clamp(max(pose.talk||0,(pose.chat||0)*.67)*3.6,0,1);
 const guard=hero&&persona==="fighter";
 const priest=!hero&&c===ivory,veil=!hero&&!priest&&id%3===1;
 const barefoot=onMount(x,z);
 const skin=[0xbd8056,0xbf8a62,0xa26c49,0xd2996d,0xa0603b,0xb5744d][id%6];
 const hair=id%8===5?0x8a7661:id%3===1?0x211914:0x37251e,beard=!veil&&id%5!==2&&id%7!==4;
 const mantle=pose.courier?0xc78037:hero?guard?0x963c29:rider?0x2e6270:0xf3e6bf:priest?0xfff6e5:tone(npcCloth[(id+2)%8],.89);
 const cloth=pose.courier?0xe09c38:priest?0xfff8e7:hero?guard?0x415565:rider?0xecd4a7:0xb69061:veil?c:id%3===0?tone(c,1.05):0xe9d1a8;
 const edge=priest?0xe6d6b6:hero?guard?0xe4b573:rider?0xd5ac68:0x385875:0xd4ba8e,belt=priest?0xbd9a83:0x754735;
 const lowDet=economy(),g=hero?(lowDet?12:18):pose.close?(lowDet?10:14):(lowDet?6:8),body=veil?.90:1+sin(id*716)*.113;
 const step=sin(stridePhase)*power,breath=sin(t*2.43+id)*.004;
 const custom=hero||pose.close,still=(1-power)*(rider?0:1);
 const transfer=sin(t*1.37+id*4.2)*still;
 const roll=.023*power*cos(stridePhase-.13)-(pose.bank||0)*.22+.016*transfer;
 const up=breath+power*(.016*cos(2*stridePhase-.53)-.013);
 const run=hero&&!rider?smooth(2,4.6,pose.pace||0):0;
 const lean=rider?-.061-.247*smooth(3,10,pose.pace)-.007*clamp(pose.accel,-5,5)-.119*pose.grade+.052*pose.power*cos(pose.cycle-.38):-.039*power-.113*run;
 const hem=rider?.622:priest?.115:veil?.14:hero?guard?.491:.353:.28+(id%6)*.06;
//@include people/person/shapes.js
//@include people/person/legs.js
//@include people/person/tunic.js
//@include people/person/arms.js
//@include people/person/face.js
//@include people/person/hair.js
//@include people/person/outfit.js
//@include people/person/place.js
}

// Distant pilgrims use a short silhouette mesh. Keep the near walk cycle fully articulated.
function distant(x,y,z,a,s,c,f,id,gait){
 let priest=c===ivory,veil=!priest&&id%3===1,l=sin(f)*.26*gait,d=sin(a)*.09,u=cos(a)*.09;
 let cloth=priest?0xfff7df:veil||id%3===0?c:0xe9d1a8;
 let h=priest?.115:veil?.14:.28+(id%6)*.06;
 for(let sign of [-1,1]){
  let X=x+u*sign,Z=z+d*sign;
  let hop=gait*max(0,-sign*cos(f)),foot=[X-sign*l*sin(a),y+.052+.12*hop,Z+sign*l*cos(a)];
  let knee=[X-sin(a)*(l*sign*.47-.072*hop),y+.429*s+.084*hop,Z+cos(a)*(l*sign*.47-.072*hop)];
  beam(foot,knee,.036,0xad7652,0,5,.064);
  beam(knee,[X,y+.78*s,Z],.062,0xac714a,0,5,.073);
  beam(foot,[foot[0]+.132*sin(a),foot[1]-.011,foot[2]-.132*cos(a)],.049,onMount(x,z)?0xb98257:0x603720,0,5,.038);
  let elbow=[x+2.54*u*sign+sign*l*.52*sin(a),y+1.06*s,z+2.54*d*sign-sign*l*.52*cos(a)];
  beam([x+2.1*u*sign,y+1.39*s,z+2.1*d*sign],elbow,.088,cloth,0,5,.078);
  beam(elbow,[x+2.68*u*sign+(sign*l+.095)*sin(a),y+.791*s+.047*abs(l),z+2.68*d*sign-(sign*l+.095)*cos(a)],.056,priest||veil?cloth:0xad7652,0,5,.047)
 }
 pillar(x,y+h*s,z,.22*s,(1-h)*s,.16*s,cloth,0,7,.82,0,false);
 pillar(x,y+.953*s,z,.17*s,.06*s,.166*s,priest?0xb59172:0x713f26,0,7,1,0,false);
 pillar(x,y+1.01*s,z,.166*s,.39*s,.215*s,priest||id%4===0?cloth:tone(npcCloth[(id+2)%8],.92),0,7,.79);
 pillar(x,y+1.39*s,z,.064*s,.123*s,.065*s,0xbc865e,0,7,1,0,false);
 pillar(x,y+1.492*s,z,.063*s,.103*s,.103*s,0xad7652,23,8,1.13,0,false);
 pillar(x,y+1.595*s,z,.103*s,.055*s,.1*s,0xb37951,23,8,1.14,0,false);
 if(!veil&&!priest&&id%5!==2)beam([x+.058*sin(a),y+1.485*s,z-.058*cos(a)],[x+.083*sin(a),y+1.565*s,z-.083*cos(a)],.046,0x4a3122,0,6,.062);
 if(!veil)beam([x+.093*sin(a),y+1.61*s,z-.093*cos(a)],[x+.136*sin(a),y+1.569*s,z-.136*cos(a)],.02,0xb88159,0,5,.017);
 pillar(x,y+(veil?1.43:1.634)*s,z,(veil?.182:.11)*s,(veil?.309:.121)*s,.088*s,priest?white:veil?cloth:id%8===5?0x78675e:0x37251e,0,7);
 if(!liveShadows&&field&&field[round((z-y*SZ+SHZ)*SCALE)*SM+round((x-y*SX+SHX)*SCALE)]<(y+.38+128)*256)
 face([x-.2,y+.015,z-.12],[x+.13,y+.015,z+.21],[x+.13-1.74*SX,y+.015,z+.21-1.74*SZ],[x-.2-1.74*SX,y+.015,z-.12-1.74*SZ],0x9b8575,12)
}
function veryDistant(x,y,z,s,c,id){
 const priest=c===ivory,veil=!priest&&id%3===1,cloth=priest?0xfff7df:veil||id%3===0?c:0xe9d1a8;
 pillar(x,y+.15*s,z,.21*s,.85*s,.16*s,cloth,0,5,.82,0,false);
 pillar(x,y+1.0*s,z,.17*s,.4*s,.2*s,priest||id%4===0?cloth:tone(npcCloth[(id+2)%8],.92),0,5,.8,0,false);
 pillar(x,y+1.45*s,z,.11*s,.22*s,.1*s,priest?white:veil?cloth:0xad7652,0,5)
}
