(()=>{const O=__outskirts,W=__wild,H=(x,z)=>O.inBox(x,z)?(O.open(x,z)?O.base(x,z):null):__regions.heightAt(x,z);
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const T=[],G=[],r2=v=>+v.toFixed(2),r1=v=>+v.toFixed(1);
const put=(x,z,r,k)=>T.push([r1(x),r1(z),r2(r),k]);
put(-112,366,0,'k0');put(-172,367,0,'k1');put(-430,372,0,'s2');
const at=(x,up)=>{const b=O.base(x,333);for(let z=345;z<470;z+=.5)if(O.base(x,z)-b>up)return z};
let i=0;for(let x=-449;x>=-705;x-=17.2,i++){if(i%6!==5)put(x,at(x,8.5),0,i%2?'s1':'s0')}
i=0;for(let x=-458;x>=-690;x-=17.2,i++){if(i%5!==3)put(x,at(x,29),0,i%2?'s0':'s1')}
const sites=[...(window.__sitesList||[])];
const areas=[[-60,300,385,1100,16],[-930,-520,470,1100,6],[-1500,-960,-900,300,12],[-700,300,-1500,-1040,9],[380,1000,-1150,450,14]];
const near=(L,x,z,d)=>L.some(q=>Math.hypot(q[0]-x,q[1]-z)<d);
const SITE=[[-539,-1175,75]];
for(const [x0,x1,z0,z1,n] of areas){let c=0;for(let t=0;t<6000&&c<n;t++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0),e=6;const h=H(x,z),a=H(x+e,z),b=H(x-e,z),c1=H(x,z+e),d=H(x,z-e);if([h,a,b,c1,d].some(q=>q==null))continue;const gx=(a-b)/12,gz=(c1-d)/12,s=Math.hypot(gx,gz);if(s<.14||s>.5)continue;if(near(T,x,z,38)||O.blocked(x,z,16)||Math.abs(z-333)<22&&O.inBox(x,z)||O.houseNear(x,z)<34&&O.inBox(x,z)||SITE.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]))continue;if(!O.inBox(x,z)&&!valid(x,z,height(x,z),1))continue;c++;put(x,z,Math.atan2(gx,gz),['r0','r0','r1','r0','r2','r1'][c%6])}T.push(c)}
const TT=T.filter(q=>q.length);
const ga=[[350,640,-960,300,10,7],[-500,280,-1230,-1005,6,0],[-1240,-960,-850,80,6,7],[-60,290,190,800,7,0],[-900,-560,150,318,4,7]];const cnt=[];
for(const [x0,x1,z0,z1,n,k] of ga){let c=0;for(let t=0;t<9000&&c<n;t++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0),A=Math.round(12+R()*9),B=Math.round(9+R()*6);const g=[H(x+6,z),H(x-6,z),H(x,z+6),H(x,z-6)];if(g.some(q=>q==null))continue;const gx=(g[0]-g[1])/12,gz=(g[2]-g[3])/12,s=Math.hypot(gx,gz);if(s>.22)continue;const r=s>.03?Math.atan2(gx,gz):0,cc=Math.cos(r),ss=Math.sin(r);let ok=true;for(let b=-B-2;b<=B+2&&ok;b+=3)for(let a=-A-2;a<=A+2;a+=3){const X=x+b*ss+a*cc,Z=z+b*cc-a*ss;if(H(X,Z)==null||O.blocked(X,Z,1.5)||O.inBox(X,Z)&&(O.houseNear(X,Z)<9||O.edge(X,Z)<20||Math.abs(Z-333)<9)||!O.inBox(X,Z)&&!valid(X,Z,height(X,Z),.8)||SITE.some(q=>Math.hypot(q[0]-X,q[1]-Z)<q[2])){ok=false;break}}if(!ok||near(G,x,z,44)||near(TT,x,z,46))continue;c++;G.push([r1(x),r1(z),r2(r),A,B,c%3?k:(k?0:7),c%3===1?1:0])}cnt.push(c)}
return JSON.stringify({T:TT,G,c:T.filter(q=>!q.length),cnt})})()
