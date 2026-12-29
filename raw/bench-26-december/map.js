// picture of what the last FLOOD reached: '.' reached, '#' not reached and blocked, ' ' not reached but free
const [X0,Z0,G]=VO,at=new Set([...VIS.values()].map(n=>n[0]+','+n[1]));let o='';const S=SS;for(let i=-RR;i<=RR;i+=S){let l='';for(let j=-RR;j<=RR;j+=S){const x=X0+i*G,z=Z0+j*G;l+=!i&&!j?'@':at.has(i+','+j)?'.':valid(x,z,height(x,z,p.y+30))?' ':'#'}o+=l+'\n'}return o
