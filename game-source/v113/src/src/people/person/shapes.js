 // Each ring specifies height, lateral and front-to-back radii, then horizontal offsets.
 function form(rows,color,n=g,folds=0,texture=0){
   let prev;
   for(let k=0;k<rows.length;k++){
    let [h,rx,rz,X=0,Z=0]=rows[k],ring=[];
    for(let i=0;i<n;i++){
      let a=TAU*i/n,fold=1+folds*(sin(a*6+h*4)+.34*cos(a*9-h));
      ring.push([X+cos(a)*rx*fold,h,Z+sin(a)*rz*fold,1+(fold-1)*.88,i/n*3,h*3.7])
    }
    if(prev)for(let i=0;i<n;i++){
      let j=(i+1)%n;
      face(prev[j],prev[i],ring[i],ring[j],Array.isArray(color)?color[k-1]:color,texture||(color===skin?23:color===hair?32:0))
    }
    prev=ring
   }
 }
 function limb(a,b,w,k,end=w){beam(a,b,w,k,k===skin?23:k===hair?32:k===cloth?21:30,custom?(lowDet?6:8):5,end)}
 function oval(X,Y,Z,rx,ry,rz,col,n=6){
  form([[Y-ry,.001,.001,X,Z],[Y-ry*.32,.94*rx,.94*rz,X,Z],[Y+ry*.42,rx,rz,X,Z],[Y+ry,.001,.001,X,Z]],col,n)
 }
